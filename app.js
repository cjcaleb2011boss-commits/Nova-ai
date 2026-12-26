
// ======================================
// NOVA PERSONAL ASSISTANT
// ======================================

// CONNECT HTML ELEMENTS
const command = document.getElementById("command");
const chat = document.getElementById("chat");
const send = document.getElementById("send");
const mic = document.getElementById("mic");

// ======================================
// LOAD SAVED INFORMATION
// ======================================

function loadSavedData(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch (error) {
    return fallback;
  }
}

let conversation = loadSavedData("novaConversation", []);
let savedMemory = loadSavedData("novaMemory", []);
let userName = localStorage.getItem("novaUserName") || "";

// Make sure saved data has the expected format
if (!Array.isArray(conversation)) conversation = [];
if (!Array.isArray(savedMemory)) savedMemory = [];

// ======================================
// DISPLAY MESSAGES
// ======================================

function addMessage(text, className) {
  const message = document.createElement("div");
  message.className = className;
  message.textContent = text;
  chat.appendChild(message);
  chat.scrollTop = chat.scrollHeight;
}

// ======================================
// VOICE
// ======================================

function speak(text) {
  if (!("speechSynthesis" in window)) return;

  window.speechSynthesis.cancel();

  const speech = new SpeechSynthesisUtterance(text);
  speech.lang = "en-US";
  speech.rate = 1;

  window.speechSynthesis.speak(speech);
}

// ======================================
// SAVE CONVERSATION
// ======================================

function remember(text, reply) {
  conversation.push({
    user: text,
    assistant: reply
  });

  if (conversation.length > 50) {
    conversation.shift();
  }

  localStorage.setItem(
    "novaConversation",
    JSON.stringify(conversation)
  );
}

// ======================================
// SAVE PERSONAL MEMORY
// ======================================

function saveMemory(memory) {
  savedMemory.push(memory);

  localStorage.setItem(
    "novaMemory",
    JSON.stringify(savedMemory)
  );
}

// ======================================
// UNDERSTAND MESSAGES
// ======================================

function getReply(input) {
  const text = input
    .toLowerCase()
    .trim()
    .replace(/[’']/g, "")
    .replace(/[!?.,]/g, "")
    .replace(/\s+/g, " ")
    .replace(/\bwetin you remember\b/g, "what do you remember")
    .replace(/\bwetin you know about me\b/g, "what do you know about me")
    .replace(/\bwats\b/g, "what is")
    .replace(/\bhow far\b/g, "how are you")
    .replace(/\bwho be you\b/g, "who are you");

  // GREETINGS
  if (
    text === "hello" ||
    text === "hi" ||
    text === "hey" ||
    text === "hello nova"
  ) {
    return "Hello! I'm NOVA. How can I help you today?";
  }

  // SAVE NAME
  if (text.startsWith("my name is ")) {
    userName = input.substring(11).trim();
    localStorage.setItem("novaUserName", userName);
    return "Nice to meet you, " + userName + "! I'll remember your name.";
  }

  // ASK NAME
  if (
    text.includes("what is my name") ||
    text.includes("do you know my name")
  ) {
    return userName
      ? "Your name is " + userName + "."
      : "You haven't told me your name yet.";
  }

  // SAVE MEMORY
  if (text.startsWith("remember that ")) {
    const memory = input.substring(14).trim();

    if (!memory) return "What would you like me to remember?";

    saveMemory(memory);
    return "Okay! I'll remember that: " + memory;
  }

  // SHOW MEMORIES
  if (
    text.includes("what do you remember") ||
    text.includes("what do you know about me")
  ) {
    if (savedMemory.length === 0) {
      return "I don't have any saved personal memories yet.";
    }

    return "Here is what I remember: " + savedMemory.join("; ");
  }

  // WHO ARE YOU
  if (text.includes("who are you")) {
    return "I'm NOVA, your personal assistant. I'm still being developed!";
  }

  // CREATOR
  if (text.includes("who created you")) {
    return "You are building me as your personal assistant.";
  }

  // HOW ARE YOU
  if (text.includes("how are you")) {
    return "I'm working properly and ready to help!";
  }

  // TIME
  if (text.includes("what time") || text === "time") {
    return "The current time is " +
      new Date().toLocaleTimeString();
  }

  // DATE
  if (text.includes("what date") || text.includes("today date")) {
    return "Today's date is " +
      new Date().toLocaleDateString();
  }

  // THANK YOU
  if (text.includes("thank you") || text === "thanks") {
    return "You're welcome!";
  }

  // HELP
  if (text === "help" || text === "what can you do") {
    return "I can greet you, remember your name, save personal memories, answer simple questions and remember recent conversations.";
  }

  // OPEN WEBSITES
  if (text === "open youtube") {
    window.open("https://www.youtube.com", "_blank");
    return "Opening YouTube.";
  }

  if (text === "open google") {
    window.open("https://www.google.com", "_blank");
    return "Opening Google.";
  }

  // SIMPLE MATH
  const math = text.match(/^(-?\d+)\s*([+*/-])\s*(-?\d+)$/);

  if (math) {
    const a = Number(math[1]);
    const b = Number(math[3]);
    const operator = math[2];

    if (operator === "+") return "The answer is " + (a + b);
    if (operator === "-") return "The answer is " + (a - b);
    if (operator === "*") return "The answer is " + (a * b);
    if (operator === "/") {
      return b === 0
        ? "Division by zero is not allowed."
        : "The answer is " + (a / b);
    }
  }

  // RECENT CONVERSATION
  if (
    text.includes("what were we talking about") ||
    text.includes("what did we discuss") ||
    text.includes("what did we talk about")
  ) {
    if (conversation.length === 0) {
      return "We haven't discussed anything yet.";
    }

    return "Here is what we discussed recently: " +
      conversation.slice(-5)
        .map(item => item.user)
        .join("; ");
  }

  // LAST ANSWER
  if (
    text.includes("repeat your last answer") ||
    text.includes("what was your last answer")
  ) {
    if (conversation.length === 0) {
      return "I haven't answered anything yet.";
    }

    return conversation[conversation.length - 1].assistant;
  }

  // LAST MESSAGE
  if (text.includes("what did i just say")) {
    if (conversation.length === 0) {
      return "You haven't sent a message yet.";
    }

    return "Your last message was: " +
      conversation[conversation.length - 1].user;
  }

  // PERSONAL INFORMATION
  if (text.includes("tell me about myself")) {
    return userName
      ? "Your name is " + userName +
        ". Saved memories: " + savedMemory.join("; ")
      : "I haven't saved your name yet.";
  }

  // FALLBACK
  return "I'm still learning. I don't know how to answer that yet.";
}

// ======================================
// SEND MESSAGE
// ======================================

async function sendCommand() {
  const input = command.value.trim();

  if (!input) return;

  addMessage(input, "user-message");
  command.value = "";
  send.disabled = true;

  let reply = getReply(input);

  if (reply.startsWith("I'm still learning.")) {
    try {
      const response = await fetch(
        "/.netlify/functions/nova",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            message: input
          })
        }
      );

      const data = await response.json();

      if (response.ok && data.reply) {
        reply = data.reply;
      } else {
        reply = "My server could not process that message.";
      }

    } catch (error) {
      reply = "I couldn't connect to my server. Please try again.";
    }
  }

  remember(input, reply);

  addMessage(reply, "bot-message");
  speak(reply);

  send.disabled = false;
}

// ======================================
// MICROPHONE
// ======================================

function startListening() {
  const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    addMessage(
      "Voice recognition is not supported in this browser.",
      "bot-message"
    );
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = "en-US";

  recognition.onresult = function(event) {
    command.value = event.results[0][0].transcript;
    sendCommand();
  };

  recognition.onerror = function() {
    addMessage("I couldn't hear you clearly. Please try again.", "bot-message");
  };

  recognition.start();
}

// ======================================
// BUTTON CONNECTIONS
// ======================================

send.addEventListener("click", sendCommand);

command.addEventListener("keydown", function(event) {
  if (event.key === "Enter") {
    sendCommand();
  }
});

mic.addEventListener("click", startListening);

// ======================================
// RESTORE RECENT CHAT ON PAGE LOAD
// ======================================

conversation.forEach(function(item) {
  if (item && item.user && item.assistant) {
    addMessage(item.user, "user-message");
    addMessage(item.assistant, "bot-message");
  }
});
