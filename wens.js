// =====================================
// SANAD - WENS CONVERSATION
// Clean Working Version
// =====================================

// 1. عناصر الصفحة
const chatMessages = document.getElementById("chatMessages");
const messageInput = document.getElementById("messageInput");
const sendButton = document.getElementById("sendButton");

const micButton = document.getElementById("micButton");
const voiceTitle = document.getElementById("voiceTitle");
const voiceStatus = document.getElementById("voiceStatus");
const stopVoiceButton = document.getElementById("stopVoiceButton");

let recognition = null;
let isListening = false;

const WENS_STORAGE_KEY = "sanadWensConversation";

// التأكد من وجود عناصر الصفحة
if (
    !chatMessages ||
    !messageInput ||
    !sendButton ||
    !micButton ||
    !voiceTitle ||
    !voiceStatus ||
    !stopVoiceButton
) {
    console.error("Sanad: بعض عناصر صفحة ونس غير موجودة.");
} else {

// =====================================
// 2. حفظ المحادثة
// =====================================

function saveConversation() {
    const messages = [];

    chatMessages.querySelectorAll(".chat-message").forEach(function(message) {
        const sender = message.classList.contains("user-message")
            ? "user"
            : "sanad";

        const paragraph = message.querySelector("p");

        if (paragraph) {
            messages.push({
                sender: sender,
                text: paragraph.textContent
            });
        }
    });

    try {
        localStorage.setItem(
            WENS_STORAGE_KEY,
            JSON.stringify(messages)
        );
    } catch (error) {
        console.error("Save error:", error);
        voiceStatus.textContent = "تعذر حفظ المحادثة على الجهاز.";
    }
}

// =====================================
// 3. إضافة رسالة
// =====================================

function addMessage(text, sender, shouldSave = true) {
    const message = document.createElement("div");

    message.className =
        sender === "user"
            ? "chat-message user-message"
            : "chat-message sanad-message";

    const name = document.createElement("strong");

    name.textContent =
        sender === "user" ? "أنت" : "سند ❤️";

    const paragraph = document.createElement("p");
    paragraph.textContent = text;

    message.appendChild(name);
    message.appendChild(paragraph);

    chatMessages.appendChild(message);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    if (shouldSave) {
        saveConversation();
    }
}

// =====================================
// 4. استرجاع المحادثة
// =====================================

function loadConversation() {
    try {
        const saved = localStorage.getItem(WENS_STORAGE_KEY);

        if (!saved) return;

        const messages = JSON.parse(saved);

        if (!Array.isArray(messages)) return;

        chatMessages.innerHTML = "";

        messages.forEach(function(message) {
            if (
                message &&
                typeof message.text === "string" &&
                (
                    message.sender === "user" ||
                    message.sender === "sanad"
                )
            ) {
                addMessage(
                    message.text,
                    message.sender,
                    false
                );
            }
        });

    } catch (error) {
        console.error("Load error:", error);
    }
}

// =====================================
// 5. محادثة جديدة
// =====================================

function startNewConversation() {
    const confirmed = confirm(
        "هل تريد بدء محادثة جديدة؟ سيتم مسح المحادثة السابقة."
    );

    if (!confirmed) return;

    chatMessages.innerHTML = "";

    localStorage.removeItem(WENS_STORAGE_KEY);

    if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
    }

    addMessage(
        "أهلاً بيك من جديد! ❤️ تحب نحكي عن إيه النهارده؟",
        "sanad"
    );
}

const newChatButton = document.createElement("button");

newChatButton.textContent = "＋ محادثة جديدة";
newChatButton.type = "button";

newChatButton.style.cssText = `
    display: block;
    margin: 12px auto;
    padding: 10px 20px;
    border: 1px solid #347C70;
    border-radius: 12px;
    background: white;
    color: #347C70;
    cursor: pointer;
    font-size: 15px;
`;

newChatButton.addEventListener("click", startNewConversation);

chatMessages.insertAdjacentElement(
    "afterend",
    newChatButton
);

// =====================================
// 6. عقل سند وشخصيته
// =====================================

function getSanadReply(message) {

    const normalize = function(text) {
        return text
            .toLowerCase()
            .replace(/[أإآ]/g, "ا")
            .replace(/ة/g, "ه")
            .replace(/ى/g, "ي")
            .replace(/[ًٌٍَُِّْـ]/g, "")
            .trim();
    };

    const msg = normalize(message);

    // التحية
    if (/السلام|صباح الخير|مساء الخير|اهلا|هاي|ازيك/.test(msg)) {
        return "أهلاً بيك! ❤️ عامل إيه النهارده؟ احكيلي يومك كان عامل إزاي.";
    }

    // التعريف بسند
    if (/انت مين|عرفني بنفسك|اسمك ايه|انت سند/.test(msg)) {
        return "أنا سند، رفيقك اللي تقدر تحكي معاه وتشاركني يومك وذكرياتك. ❤️";
    }

    // الحزن
    if (/زعلان|حزين|مضايق|متضايق|مخنوق|قلقان/.test(msg)) {
        return "أنا سامعك، ومش لازم تحكي كل حاجة مرة واحدة. إيه اللي مضايقك؟ خد وقتك.";
    }

    // الوحدة
    if (/وحيد|لوحدي|الوحده|مفيش حد/.test(msg)) {
        return "الوحدة ساعات بتكون صعبة. تحب تحكيلي عن يومك أو نفتكر مع بعض ذكرى حلوة؟";
    }

    // السعادة
    if (/مبسوط|فرحان|سعيد|خبر حلو/.test(msg)) {
        return "يا سلام! ❤️ فرحت إن عندك حاجة حلوة النهارده. احكيلي إيه اللي حصل؟";
    }

    // العائلة
    if (/ابني|بنتي|احفادي|عيلتي|اسرتي|جوزي|مراتي/.test(msg)) {
        return "العيلة ليها مكانة كبيرة في القلب ❤️ احكيلي عنهم، إيه أكتر حاجة بتحب تعملها معاهم؟";
    }

    // الذكريات
    if (/زمان|ذكريات|ايام زمان|طفولتي|وانا صغير/.test(msg)) {
        return "ذكريات زمان دايماً وراها حكايات جميلة! إيه ذكرى لسه فاكرها لحد دلوقتي؟";
    }

    // القصص
    if (/قصه|حكايه|احكيلي قصه/.test(msg)) {
        return "كان يا ما كان، في يوم جميل، كان فيه شخص بيحب يساعد كل اللي حواليه. تحب أكمّل الحكاية؟";
    }

    // التسلية
    if (/زهقان|ملان|نلعب|نتسلى|عايز اضحك/.test(msg)) {
        return "طب إيه رأيك نغيّر الجو؟ 😄 تحب نلعب لعبة أسئلة سريعة ولا أقولك لغز؟";
    }

    // الأدوية
    if (/دواء|ادويه|علاج|ميعاد الدواء/.test(msg)) {
        return "تقدر تراجع مواعيد أدويتك من صفحة أدويتي. ولو عندك سؤال عن الجرعة أو العلاج، اسأل طبيبك أو الصيدلي.";
    }

    // الشكر
    if (/شكرا|متشكر|تسلم|ربنا يخليك/.test(msg)) {
        return "العفو ❤️ تحب نكمل كلامنا في موضوع تاني؟";
    }

    // المتابعة
    if (/ليه|ازاي|وبعدين|كمل|وبعد كده/.test(msg)) {
        return "سؤال جميل! احكيلي تقصد إيه أكتر عشان أقدر أتابع معاك.";
    }

    // ردود عامة متنوعة
    const replies = [
        "احكيلي أكتر، حابب أسمع باقي كلامك.",
        "فهمت قصدك. وإيه رأيك أنت في الموضوع ده؟",
        "طب خلينا نتكلم عنها واحدة واحدة.",
        "ممكن تحكيلي مثال حصل معاك؟",
        "أنا متابع كلامك. تحب نكمل في نفس الموضوع؟"
    ];

    return replies[Math.floor(Math.random() * replies.length)];
}

// =====================================
// 7. إرسال الرسائل
// =====================================

function sendMessage() {

    const message = messageInput.value.trim();

    if (!message) return;

    // منع تكرار الإرسال
    sendButton.disabled = true;

    addMessage(message, "user");

    messageInput.value = "";

    setTimeout(function() {

        try {
            const reply = getSanadReply(message);

            addMessage(reply, "sanad");

            speakReply(reply);

        } catch (error) {
            console.error("Reply error:", error);

            addMessage(
                "معلش، حصلت مشكلة بسيطة. ممكن تحاول تاني؟",
                "sanad"
            );

        } finally {
            sendButton.disabled = false;
            messageInput.focus();
        }

    }, 400);
}

sendButton.addEventListener("click", sendMessage);

messageInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        event.preventDefault();
        sendMessage();
    }
});

// =====================================
// 8. صوت سند
// =====================================

function speakReply(text) {

    if (!("speechSynthesis" in window)) {
        voiceStatus.textContent =
            "المتصفح لا يدعم تشغيل الصوت.";
        return;
    }

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(text);

    speech.lang = "ar-EG";
    speech.rate = 0.9;
    speech.pitch = 1;
    speech.volume = 1;

    const voices = window.speechSynthesis.getVoices();

    const arabicVoice = voices.find(function(voice) {
        return voice.lang.toLowerCase().startsWith("ar-eg");
    }) || voices.find(function(voice) {
        return voice.lang.toLowerCase().startsWith("ar");
    });

    if (arabicVoice) {
        speech.voice = arabicVoice;
    }

    speech.onstart = function() {
        voiceStatus.textContent = "سند بيتكلم معاك...";
    };

    speech.onend = function() {
        voiceStatus.textContent =
            "اضغط على الميكروفون عشان تتكلم تاني.";
    };

    speech.onerror = function() {
        voiceStatus.textContent =
            "حصلت مشكلة في الصوت. تقدر تكمل بالكتابة.";
    };

    window.speechSynthesis.speak(speech);
}

// =====================================
// 9. التعرف على الكلام
// =====================================

const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

if (SpeechRecognition) {

    recognition = new SpeechRecognition();

    recognition.lang = "ar-EG";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = function() {
        isListening = true;

        micButton.classList.add("listening");

        voiceTitle.textContent = "سند بيسمعك...";
        voiceStatus.textContent = "اتكلم دلوقتي براحتك.";
    };

    recognition.onresult = function(event) {

        const spokenText =
            event.results[0][0].transcript;

        messageInput.value = spokenText;

        sendMessage();
    };

    recognition.onerror = function(event) {

        console.log("Speech Recognition Error:", event.error);

        const errors = {
            "no-speech": "لم أسمع أي كلام. حاول مرة أخرى.",
            "audio-capture": "لم أتمكن من الوصول للميكروفون.",
            "not-allowed": "المتصفح لا يسمح باستخدام الميكروفون.",
            "network": "مشكلة في الاتصال بخدمة التعرف على الكلام.",
            "service-not-allowed": "خدمة التعرف على الكلام غير متاحة.",
            "aborted": "تم إيقاف الاستماع."
        };

        voiceStatus.textContent =
            errors[event.error] || "حدث خطأ: " + event.error;
    };

    recognition.onend = function() {

        isListening = false;

        micButton.classList.remove("listening");

        voiceTitle.textContent = "اتكلم مع سند";
    };

} else {

    micButton.disabled = true;

    voiceStatus.textContent =
        "التعرف على الكلام غير مدعوم في هذا المتصفح. استخدم الكتابة حالياً.";
}

// =====================================
// 10. زر الميكروفون
// =====================================

micButton.addEventListener("click", function() {

    if (!recognition) return;

    if (isListening) {
        recognition.stop();
        return;
    }

    try {
        recognition.start();
    } catch (error) {
        voiceStatus.textContent =
            "الميكروفون مشغول أو لم يتمكن المتصفح من تشغيله.";
    }
});

// =====================================
// 11. إيقاف الصوت
// =====================================

stopVoiceButton.addEventListener("click", function() {

    if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
    }

    if (recognition && isListening) {
        recognition.stop();
    }

    voiceStatus.textContent = "تم إيقاف الصوت.";
});

// =====================================
// 12. تحميل المحادثة والأصوات
// =====================================

loadConversation();

if ("speechSynthesis" in window) {
    window.speechSynthesis.onvoiceschanged = function() {
        window.speechSynthesis.getVoices();
    };
}

} // نهاية التأكد من عناصر الصفحة
