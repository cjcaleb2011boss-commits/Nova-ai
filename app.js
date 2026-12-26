
const command = document.getElementById("command");
const chat = document.getElementById("chat");
const send = document.getElementById("send");
const mic = document.getElementById("mic");

const conversation = [];
let userName = localStorage.getItem("novaUserName") || "";

let savedMemory = JSON.parse(
  localStorage.getItem("novaMemory") || "[]"
);

function addMessage(text, sender) {
  const message = document.createElement("div");
  message.className = sender;
  message.textContent = text;
  chat.appendChild(message);
  chat.scrollTop = chat.scrollHeight;
}

function speak(text) {
  if (!("speechSynthesis" in window)) return;

  speechSynthesis.cancel();

  const voice = new SpeechSynthesisUtterance(text);
  voice.lang = "en-NG";
  voice.rate = 1;
  speechSynthesis.speak(voice);
}

function remember(text, reply) {
  conversation.push({ user: text, assistant: reply });

  // Keep the latest 20 exchanges in memory.
  if (conversation.length > 20) {
    conversation.shift();
  }
}

function getReply(input) {
  const text = input.toLowerCase().trim();

  if (/^(hi|hello|hey|good morning|good afternoon|good evening)\b/.test(text)) {
    return "Hello! I'm NOVA. It's good to hear from you. What would you like to talk about?";
  }

  if (text.startsWith("my name is ")) {
  userName = input.substring(11).trim();

  localStorage.setItem("novaUserName", userName);

  return "Nice to meet you, " + userName +
    "! I'll remember your name even after you close the website.";
}

if (text.includes("what is my name")) {
  return userName
    ? "Your name is " + userName + "."
    : "You haven't told me your name yet.";
}

if (text.startsWith("remember that ")) {
  const fact = input.substring(14).trim();

  if (!fact) return "What would you like me to remember?";

  savedMemory.push(fact);
  localStorage.setItem("novaMemory", JSON.stringify(savedMemory));

  return "I'll remember that: " + fact;


if (text.includes("what do you remember")) {
  if (savedMemory.length === 0) {
    return "I don't have any saved memories yet. Tell me something by saying: Remember that...";
  }

  return "Here is what I remember:\n" +
    savedMemory.map((item, index) =>
      (index + 1) + ". " + item
    ).join("\n");
}


  if (text.includes("what is my name")) {
    return userName
      ? "Your name is " + userName + "."
      : "You haven't told me your name yet.";
  }

  if (text.includes("your name")) {
    return "I'm NOVA, your personal assistant.";
  }

  if (text.includes("who created you")) {
    return "You are the creator of this NOVA assistant project!";
  }

  if (text.includes("how are you")) {
    return "I'm working well and ready to help you!";
  }

  if (text.includes("time")) {
    return "The current time is " + new Date().toLocaleTimeString();
  }

  if (text.includes("date") || text.includes("what day")) {
    return "Today is " + new Date().toDateString();
  }

  if (text.includes("thank")) {
    return "You're welcome! What else can I help you with?";
  }

  if (text.includes("what can you do") || text.includes("help me")) {
    return "I can chat, remember details during this session, tell you the time and date, solve basic maths, and open some websites.";
  }

  if (text.includes("open youtube")) {
    window.open("https://www.youtube.com", "_blank");
    return "I'm opening YouTube in your browser.";
  }

  if (text.includes("open google")) {
    window.open("https://www.google.com", "_blank");
    return "I'm opening Google in your browser.";
  }

  const calculation = text.match(
    /^(-?\d+(?:\.\d+)?)\s*([+*/-])\s*(-?\d+(?:\.\d+)?)$/
  );

  if (calculation) {
    const a = Number(calculation[1]);
    const b = Number(calculation[3]);
    const op = calculation[2];

    if (op === "/" && b === 0) {
      return "Division by zero is not allowed.";
    }

    const answers = {
      "+": a + b,
      "-": a - b,
      "*": a * b,
      "/": a / b
    };

    return "The answer is " + answers[op];
  }

  if (text.includes("what did i just say")) 
  {
    if (conversation.length === 0) {
      return "This is the beginning of our conversation.";
    }
    return "You said: " + conversation[conversation.length - 1].user;
  }

  if (text.includes("tell me something interesting")) {
    return "Did you know? Honeybees communicate with one another using movements called the waggle dance.";
  }

  if (text.includes("who are you")) {
    return "I'm NOVA, a simple offline assistant that you're developing. My abilities will grow as we add more features.";
  }

  return "That's an interesting question. I don't know the answer yet, but I'm ready to learn more features. Try asking me another question!";
}

function sendCommand() {
  const input = command.value.trim();
  if (!input) return;

  addMessage(input, "user-message");
  command.value = "";

  const reply = getReply(input);

  remember(input, reply);

  setTimeout(() => {
    addMessage(reply, "bot-message");
    speak(reply);
  }, 300);
}

function startListening() {
  const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    addMessage("Voice input is not supported in this browser.", "bot-message");
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = "en-NG";

  recognition.onresult = (event) => {
    command.value = event.results[0][0].transcript;
    sendCommand();
  };

  recognition.onerror = () => {
    addMessage("I couldn't hear you. Please try again.", "bot-message");
  };

  recognition.start();
}

send.addEventListener("click", sendCommand);

command.addEventListener("keydown", (event) => {
  if (event.key === "Enter") sendCommand();
});

mic.addEventListener("click", startListening);
