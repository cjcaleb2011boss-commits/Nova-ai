
const command = document.getElementById("command");
const chat = document.getElementById("chat");
const send = document.getElementById("send");
const mic = document.getElementById("mic");

const conversation = JSON.parse(
  localStorage.getItem("novaConversation") || "[]"
);

let userName = localStorage.getItem("novaUserName") || "";

let savedMemory = JSON.parse(
  localStorage.getItem("novaMemory") || "[]"
);

// DISPLAY MESSAGES
function addMessage(text, sender) {
  const message = document.createElement("div");
  message.className = sender;
  message.textContent = text;
  chat.appendChild(message);
  chat.scrollTop = chat.scrollHeight;
}

// VOICE RESPONSE
function speak(text) {
  if (!("speechSynthesis" in window)) return;

  speechSynthesis.cancel();

  const voice = new SpeechSynthesisUtterance(text);
  voice.lang = "en-NG";
  voice.rate = 1;

  speechSynthesis.speak(voice);
}

// SAVE CONVERSATION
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

// NOVA RESPONSE SYSTEM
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
  

  if (/^(hi|hello|hey|good morning|good afternoon|good evening)\b/.test(text)) {
    return "Hello! I'm NOVA. How can I help you today?";
  }

  if (text.startsWith("my name is ")) {
    userName = input.substring(11).trim();

    localStorage.setItem("novaUserName", userName);

    return "Nice to meet you, " + userName +
      "! I'll remember your name.";
  }

  
  if (
    text.includes("what is my name") ||
    text.includes("whats my name") ||
    text.includes("who am i") ||
    text.includes("wats my name")
  ) {
    return userName
      ? "Your name is " + userName + "."
      : "You haven't told me your name yet.";
  }

  if (text.startsWith("remember that ")) {
    const fact = input.substring(14).trim();

    if (!fact) {
      return "What would you like me to remember?";
    }

    savedMemory.push(fact);

    localStorage.setItem(
      "novaMemory",
      JSON.stringify(savedMemory)
    );

    return "I'll remember that: " + fact;
  }

  if (
    text.includes("what do you remember") ||
    text.includes("what do you know about me")
  ) {
    if (savedMemory.length === 0) {
      return "I haven't saved any memories yet.";
    }

    return "Here is what I remember:\n" +
      savedMemory.map((item, index) =>
        (index + 1) + ". " + item
      ).join("\n");
  }

  if (
    text.includes("tell me about myself") ||
    text.includes("who am i")
  ) {
    let details = [];

    if (userName) {
      details.push("Your name is " + userName + ".");
    }

    if (savedMemory.length > 0) {
      details.push(
        "Here is what I remember about you: " +
        savedMemory.join(", ")
      );
    }

    if (details.length === 0) {
      return "I don't know much about you yet.";
    }

    return details.join(" ");
  }

  if (text.includes("your name")) {
    return "I'm NOVA, your personal assistant.";
  }

  if (text.includes("who created you")) {
    return "You are the creator of this NOVA assistant project!";
  }

  if (
    text.includes("how are you") ||
    text.includes("how r u")
  ) {
    return "I'm working well and ready to help you!";
  }

  if (text.includes("time")) {
    return "The current time is " +
      new Date().toLocaleTimeString();
  }

  if (
    text.includes("date") ||
    text.includes("what day")
  ) {
    return "Today is " + new Date().toDateString();
  }

  if (text.includes("thank")) {
    return "You're welcome! What else can I help you with?";
  }

  if (
    text.includes("what can you do") ||
    text.includes("help me")
  ) {
    return "I can chat, remember information, tell you the time and date, solve basic maths and open websites.";
  }

  if (text.includes("open youtube")) {
    window.open("https://www.youtube.com", "_blank");
    return "I'm opening YouTube.";
  }

  if (text.includes("open google")) {
    window.open("https://www.google.com", "_blank");
    return "I'm opening Google.";
  }

  const calculation = text.match(
    /^(-?\d+(?:\.\d+)?)\s*([+*/-])\s*(-?\d+(?:\.\d+)?)$/
  );

  if (calculation) {
    const a = Number(calculation[1]);
    const b = Number(calculation[3]);
    const op = calculation[2];

    if (op === "/" && b === 0) {
      return "You cannot divide by zero.";
    }

    const answers = {
      "+": a + b,
      "-": a - b,
      "*": a * b,
      "/": a / b
    };

    return "The answer is " + answers[op];
  }

  if (text.includes("what did i just say")) {
    if (conversation.length === 0) {
      return "This is the beginning of our conversation.";
    }

    return "You said: " +
      conversation[conversation.length - 1].user;
  }

  if (text.includes("tell me something interesting")) {
    return "Honeybees communicate using movements called the waggle dance.";
  }

  if (text.includes("who are you")) {
    return "I'm NOVA, your personal assistant.";
  }

if (
  text.includes("what were we talking about") ||
  text.includes("what did we discuss") ||
  text.includes("what did we talk about")
) {
  if (conversation.length === 0) {
    return "We haven't discussed anything yet.";
  }

  const recent = conversation.slice(-5);

  return "Here is what we discussed recently: " +
    recent.map(item => item.user).join("; ");
}

if (
  text.includes("repeat your last answer") ||
  text.includes("what was your last answer")
) {
  if (conversation.length === 0) {
    return "I haven't answered anything yet.";
  }

  return conversation[conversation.length - 1].assistant;
}

  return "I'm still learning. Try asking me about the time, date, or a maths question!";
}

// SEND MESSAGE TO NOVA BACKEND
async function sendCommand() {
  const input = command.value.trim();

  if (!input) return;

  addMessage(input, "user-message");
  command.value = "";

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
}

// VOICE INPUT
function startListening() {
  const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    addMessage(
      "Voice input is not supported in this browser.",
      "bot-message"
    );
    return;
  }

  const recognition = new SpeechRecognition();

  recognition.lang = "en-NG";

  recognition.onresult = (event) => {
    command.value = event.results[0][0].transcript;
    sendCommand();
  };

  recognition.onerror = () => {
    addMessage(
      "I couldn't hear you. Please try again.",
      "bot-message"
    );
  };

  recognition.start();
}

// BUTTON CONNECTIONS
send.addEventListener("click", sendCommand);

command.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    sendCommand();
  }
});

mic.addEventListener("click", startListening);
