// =====================================
// SANAD - MEDICINE REMINDER SYSTEM
// =====================================

const MEDICINE_KEY = "myMedicines";
const MEDICINE_STATUS_KEY = "medicineStatuses";

let reminderAudioFile = null;
let secondReminderAudioFile = null;

let activeReminder = null;
let secondReminderTimer = null;
let medicineFailureTimer = null;
let reminderPlayer = null;

let reminderInterval = null;


// =====================================
// 1. التنقل بين الصفحات
// =====================================

function selectRole(role) {

    if (role === "elder") {
        window.location.href = "elder.html";
    }

    else if (role === "family") {
        window.location.href = "family.html";
    }

}


// =====================================
// 2. قراءة الأدوية
// =====================================

function getMedicines() {

    try {
        return JSON.parse(
            localStorage.getItem(MEDICINE_KEY) || "[]"
        );
    }

    catch (error) {
        console.error("Medicine loading error:", error);
        return [];
    }

}


// =====================================
// 3. إضافة دواء
// =====================================

function addMedicine() {

    const nameInput = document.getElementById("medicineName");
    const timeInput = document.getElementById("medicineTime");

    if (!nameInput || !timeInput) return;

    const name = nameInput.value.trim();
    const time = timeInput.value;

    if (!name || !time) {

        alert("من فضلك اكتبي اسم الدواء وميعاده ❤️");
        return;

    }

    const medicines = getMedicines();

    medicines.push({

        id: Date.now(),
        name: name,
        time: time

    });

    localStorage.setItem(
        MEDICINE_KEY,
        JSON.stringify(medicines)
    );

    nameInput.value = "";
    timeInput.value = "";

    displayMedicines();

    alert("تمت إضافة الدواء بنجاح ❤️");

}


// =====================================
// 4. عرض الأدوية
// =====================================

function displayMedicines() {

    const list = document.getElementById("medicineList");

    if (!list) return;

    list.innerHTML = "";

    const medicines = getMedicines();

    if (medicines.length === 0) {

        list.textContent = "لسه مفيش أدوية مضافة";
        return;

    }

    medicines.forEach(function(medicine) {

        const item = document.createElement("div");

        item.className = "medicine-item";

        const name = document.createElement("span");

        name.textContent =
            medicine.name + " - " + medicine.time;

        const deleteButton = document.createElement("button");

        deleteButton.type = "button";
        deleteButton.textContent = "حذف";

        deleteButton.onclick = function() {

            deleteMedicine(medicine.id);

        };

        item.appendChild(name);
        item.appendChild(deleteButton);

        list.appendChild(item);

    });

}


// =====================================
// 5. حذف دواء
// =====================================

function deleteMedicine(id) {

    const medicines = getMedicines().filter(function(medicine) {

        return medicine.id !== id;

    });

    localStorage.setItem(
        MEDICINE_KEY,
        JSON.stringify(medicines)
    );

    displayMedicines();

}


// =====================================
// 6. قاعدة بيانات الصوت
// =====================================

function openAudioDB() {

    return new Promise(function(resolve, reject) {

        const request = indexedDB.open("SanadAudioDB", 1);

        request.onupgradeneeded = function() {

            const db = request.result;

            if (!db.objectStoreNames.contains("audioFiles")) {

                db.createObjectStore("audioFiles");

            }

        };

        request.onsuccess = function() {

            resolve(request.result);

        };

        request.onerror = function() {

            reject(request.error);

        };

    });

}


// حفظ التسجيل

async function saveAudio(key, file) {

    const db = await openAudioDB();

    return new Promise(function(resolve, reject) {

        const transaction = db.transaction(
            "audioFiles",
            "readwrite"
        );

        transaction.objectStore("audioFiles").put(file, key);

        transaction.oncomplete = function() {

            db.close();
            resolve();

        };

        transaction.onerror = function() {

            db.close();
            reject(transaction.error);

        };

    });

}


// تحميل التسجيل

async function loadAudio(key) {

    const db = await openAudioDB();

    return new Promise(function(resolve, reject) {

        const transaction = db.transaction(
            "audioFiles",
            "readonly"
        );

        const request = transaction
            .objectStore("audioFiles")
            .get(key);

        request.onsuccess = function() {

            db.close();
            resolve(request.result);

        };

        request.onerror = function() {

            db.close();
            reject(request.error);

        };

    });

}


// =====================================
// 7. تحميل التسجيلات المحفوظة
// =====================================

async function loadSavedAudios() {

    try {

        const first = await loadAudio("firstAudio");

        const second = await loadAudio("secondAudio");

        if (first) {

            reminderAudioFile = URL.createObjectURL(first);

        }

        if (second) {

            secondReminderAudioFile = URL.createObjectURL(second);

        }

        updateAudioStatus();

    }

    catch (error) {

        console.error("Audio loading error:", error);

    }

}


// =====================================
// 8. حفظ التسجيلات من الصفحة
// =====================================

function setupAudioInputs() {

    const firstInput = document.getElementById("reminderAudio");

    const secondInput = document.getElementById("secondReminderAudio");


    if (firstInput) {

        firstInput.addEventListener("change", async function() {

            const file = this.files[0];

            if (!file) return;

            try {

                await saveAudio("firstAudio", file);

                if (reminderAudioFile) {

                    URL.revokeObjectURL(reminderAudioFile);

                }

                reminderAudioFile = URL.createObjectURL(file);

                updateAudioStatus();

                alert("تم حفظ التسجيل الأول بنجاح ❤️");

            }

            catch (error) {

                console.error(error);

                alert("حدثت مشكلة أثناء حفظ التسجيل الأول.");

            }

        });

    }


    if (secondInput) {

        secondInput.addEventListener("change", async function() {

            const file = this.files[0];

            if (!file) return;

            try {

                await saveAudio("secondAudio", file);

                if (secondReminderAudioFile) {

                    URL.revokeObjectURL(secondReminderAudioFile);

                }

                secondReminderAudioFile = URL.createObjectURL(file);

                updateAudioStatus();

                alert("تم حفظ التسجيل الثاني بنجاح ❤️");

            }

            catch (error) {

                console.error(error);

                alert("حدثت مشكلة أثناء حفظ التسجيل الثاني.");

            }

        });

    }

}


// =====================================
// 9. حالة التسجيلات
// =====================================

function updateAudioStatus() {

    const status = document.getElementById("audioStatus");

    if (!status) return;

    const first = reminderAudioFile
        ? "الأول محفوظ ✓"
        : "الأول غير موجود";

    const second = secondReminderAudioFile
        ? "الثاني محفوظ ✓"
        : "الثاني غير موجود";

    status.textContent = first + " | " + second;

}


// =====================================
// 10. تشغيل الصوت
// =====================================

function playReminderSound(audioFile) {

    if (!audioFile) {

        console.warn("لا يوجد تسجيل صوتي محفوظ.");

        return;

    }

    stopReminderSound();

    reminderPlayer = new Audio(audioFile);

    reminderPlayer.play().catch(function(error) {

        console.error("Audio playback error:", error);

    });

}


// إيقاف الصوت

function stopReminderSound() {

    if (reminderPlayer) {

        reminderPlayer.pause();

        reminderPlayer.currentTime = 0;

        reminderPlayer = null;

    }

}


// =====================================
// 11. تجربة الصوت الأول
// =====================================

function testReminderSound() {

    if (!reminderAudioFile) {

        alert("اختاري التسجيل الأول أولاً.");

        return;

    }

    playReminderSound(reminderAudioFile);

}


// =====================================
// 12. تجربة الصوت الثاني
// =====================================

function testSecondReminderSound() {

    if (!secondReminderAudioFile) {

        alert("اختاري التسجيل الثاني أولاً.");

        return;

    }

    playReminderSound(secondReminderAudioFile);

}


// =====================================
// 13. حالة الأدوية
// =====================================

function getMedicineStatuses() {

    try {

        return JSON.parse(
            localStorage.getItem(MEDICINE_STATUS_KEY) || "{}"
        );

    }

    catch (error) {

        return {};

    }

}


function saveMedicineStatus(id, status) {

    const statuses = getMedicineStatuses();

    statuses[id] = {

        status: status,

        updatedAt: new Date().toLocaleString("ar-EG")

    };

    localStorage.setItem(
        MEDICINE_STATUS_KEY,
        JSON.stringify(statuses)
    );

    updateMedicineStatusDisplay(status);

}


function updateMedicineStatusDisplay(status) {

    const element = document.getElementById("medicineStatus");

    if (!element) return;

    // لو لم يتم إرسال حالة، استرجعي آخر حالة محفوظة
    if (!status) {

        const statuses = getMedicineStatuses();

        const ids = Object.keys(statuses);

        if (ids.length === 0) {
            element.textContent = "لا توجد تحديثات حتى الآن.";
            return;
        }

        // أحدث حالة محفوظة
        const latestId = ids.sort((a, b) => {
            return new Date(statuses[b].updatedAt) -
                   new Date(statuses[a].updatedAt);
        })[0];

        status = statuses[latestId].status;
    }

    const messages = {

        pending: "⏰ يوجد دواء في انتظار التأكيد.",

        confirmed: "✅ تم تأكيد أخذ الدواء.",

        not_confirmed: "⚠️ لم يتم تأكيد أخذ الدواء."

    };

    element.textContent =
        messages[status] || "لا توجد تحديثات حتى الآن.";

}


// =====================================
// 14. تاريخ اليوم
// =====================================

function getTodayKey() {

    const now = new Date();

    return [

        now.getFullYear(),

        String(now.getMonth() + 1).padStart(2, "0"),

        String(now.getDate()).padStart(2, "0")

    ].join("-");

}


// =====================================
// 15. فحص مواعيد الأدوية
// =====================================

function checkMedicineReminders() {

    const medicines = getMedicines();

    const now = new Date();

    const currentTime =

        String(now.getHours()).padStart(2, "0") + ":" +

        String(now.getMinutes()).padStart(2, "0");


    const today = getTodayKey();

    if (activeReminder) return;


    for (const medicine of medicines) {

        const key =
            "reminded_" + today + "_" + medicine.id;

        if (

            medicine.time === currentTime &&

            !localStorage.getItem(key)

        ) {

            localStorage.setItem(key, "yes");

            showFirstReminder(medicine);

            break;

        }

    }

}


// =====================================
// 16. التذكير الأول
// =====================================

function showFirstReminder(medicine) {

    const banner = document.getElementById("reminderBanner");

    const title = document.getElementById("reminderTitle");

    const text = document.getElementById("reminderText");


    if (!banner || !text) {

        console.error("Reminder elements are missing.");

        return;

    }


    activeReminder = medicine;

    saveMedicineStatus(medicine.id, "pending");


    if (title) {

        title.textContent = "🔔 حان موعد الدواء!";

    }


    text.textContent =

        "من فضلك، حان موعد دواء " + medicine.name;


    banner.hidden = false;


    playReminderSound(reminderAudioFile);


    secondReminderTimer = setTimeout(function() {

        if (activeReminder) {

            showSecondReminder();

        }

    }, 60000);


    medicineFailureTimer = setTimeout(function() {

        if (activeReminder) {

            saveMedicineStatus(
                activeReminder.id,
                "not_confirmed"
            );


            if (title) {

                title.textContent = "⚠️ لم يتم تأكيد أخذ الدواء";

            }


            text.textContent =

                "لم يتم تأكيد دواء " +

                activeReminder.name +

                ". يرجى متابعة الأمر مع العائلة.";

        }

    }, 300000);

}


// =====================================
// 17. التذكير الثاني
// =====================================

function showSecondReminder() {

    if (!activeReminder) return;

    const title = document.getElementById("reminderTitle");

    const text = document.getElementById("reminderText");


    if (title) {

        title.textContent = "❤️ تذكير آخر من سند";

    }


    if (text) {

        text.textContent =

            "لم يتم تأكيد أخذ دواء " +

            activeReminder.name +

            ". من فضلك تذكري موعد الدواء.";

    }


    playReminderSound(secondReminderAudioFile);

}


// =====================================
// 18. تأكيد أخذ الدواء
// =====================================

function dismissReminder() {

    if (!activeReminder) return;


    clearTimeout(secondReminderTimer);

    clearTimeout(medicineFailureTimer);


    saveMedicineStatus(
        activeReminder.id,
        "confirmed"
    );


    const banner = document.getElementById("reminderBanner");

    if (banner) {

        banner.hidden = true;

    }


    stopReminderSound();

    activeReminder = null;

}


// =====================================
// 19. تشغيل النظام
// =====================================

async function initializeSanad() {

    displayMedicines();

    setupAudioInputs();

    await loadSavedAudios();

    // استرجاع آخر حالة محفوظة بعد تحديث الصفحة
    updateMedicineStatusDisplay();

    checkMedicineReminders();

    if (!reminderInterval) {

        reminderInterval = setInterval(
            checkMedicineReminders,
            5000
        );

    }

    console.log("Sanad reminder system is running.");

}

// =====================================
// 20. بدء التشغيل بعد تحميل الصفحة
// =====================================

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initializeSanad
    );

}

else {

    initializeSanad();

}
// =====================================
// 21. متابعة الأدوية في صفحة العائلة
// =====================================

function loadFamilyMedicines() {

    const list = document.getElementById("familyMedicineList");
    const lastUpdate = document.getElementById("familyLastUpdate");

    if (!list) return;

    const medicines = getMedicines();
    const statuses = getMedicineStatuses();

    list.innerHTML = "";

    if (medicines.length === 0) {

        list.textContent = "لا توجد أدوية مسجلة حتى الآن.";

        if (lastUpdate) {
            lastUpdate.textContent = "لا توجد تحديثات.";
        }

        return;
    }

    medicines.forEach(function(medicine) {

        const statusData = statuses[medicine.id];

        const status = statusData
            ? statusData.status
            : "pending";

        const messages = {

            pending: "⏰ في انتظار التأكيد",

            confirmed: "✅ تم تأكيد أخذ الدواء",

            not_confirmed: "⚠️ لم يتم تأكيد أخذ الدواء"

        };

        const item = document.createElement("div");

        item.className = "medicine-item";

        const details = document.createElement("p");

        details.textContent =
            "💊 " + medicine.name +
            " | 🕒 " + medicine.time;

        const statusText = document.createElement("p");

        statusText.textContent =
            messages[status] || "لا توجد تحديثات.";

        item.appendChild(details);
        item.appendChild(statusText);

        list.appendChild(item);

    });

    if (lastUpdate) {

        lastUpdate.textContent =
            "تم تحديث البيانات: " + new Date().toLocaleString("ar-EG");

    }

}
// =====================================
// SANAD - SOS EMERGENCY SYSTEM
// =====================================

const EMERGENCY_PHONE_KEY = "sanadEmergencyPhone";

// حفظ رقم العائلة
function saveEmergencyContact() {

    const phoneInput = document.getElementById("emergencyPhone");
    const status = document.getElementById("sosStatus");

    if (!phoneInput) return;

    const phone = phoneInput.value.trim();

    if (!/^\+?[0-9]{8,15}$/.test(phone)) {

        alert("من فضلك اكتبي رقم هاتف صحيح.");

        return;
    }

    localStorage.setItem(EMERGENCY_PHONE_KEY, phone);

    if (status) {
        status.textContent = "✅ تم حفظ رقم العائلة بنجاح.";
    }

    alert("تم حفظ رقم العائلة بنجاح ❤️");
}


// استرجاع رقم العائلة
function loadEmergencyContact() {

    const phoneInput = document.getElementById("emergencyPhone");

    if (!phoneInput) return;

    const savedPhone = localStorage.getItem(EMERGENCY_PHONE_KEY);

    if (savedPhone) {
        phoneInput.value = savedPhone;
    }
}


// تشغيل طلب المساعدة
function triggerSOS() {

    const phone = localStorage.getItem(EMERGENCY_PHONE_KEY);

    const actions = document.getElementById("sosActions");
    const status = document.getElementById("sosStatus");

    if (!phone) {

        alert("من فضلك احفظي رقم العائلة أولاً.");

        return;
    }

    const message =
        "طلب مساعدة عاجل من مستخدم تطبيق سند. أحتاج إلى التواصل معي والاطمئنان عليّ.";

    const callLink = document.getElementById("sosCall");
    const messageLink = document.getElementById("sosMessage");

    callLink.href = "tel:" + phone;

    messageLink.href =
        "sms:" + phone + "?body=" + encodeURIComponent(message);

    actions.hidden = false;

    if (status) {
        status.textContent =
            "اختار الاتصال أو فتح رسالة الاستغاثة.";
    }

}

// تحميل الرقم عند فتح الصفحة
document.addEventListener("DOMContentLoaded", loadEmergencyContact);
// =====================================
// =====================================
