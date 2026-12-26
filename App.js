
const command = document.getElementById("command");
const chat = document.getElementById("chat");

function addMessage(text, type) {
  const message = document.createElement("div");
  message.className = "message " + type;
  message.textContent = text;
  chat.appendChild(message);
  chat.scrollTop = chat.scrollHeight;
}

function speak(text) {
  if ("speechSynthesis" in window) {
    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = "en-US";
    window.speechSynthesis.speak(speech);
  }
}

function respond(text) {
  if (text.includes("hello") || text.includes("hi")) {
    return "Hello! I'm NOVA. I'm happy to assist you.";
  }

  if (text.includes("your name")) {
    return "My name is NOVA, your personal AI assistant.";
  }

  if (text.includes("time")) {
    return "The time is " + new Date().toLocaleTimeString();
  }

  if (text.includes("date")) {
    return "Today is " + new Date().toDateString();
  }

  if (text.includes("thank")) {
    return "You're welcome!";
  }

  return "I received your message: " + text +
    ". I'm still learning. More intelligence is coming soon!";
}

function sendCommand() {
  const text = command.value.trim();

  if (text === "") {
    return;
  }

  addMessage(text, "user");
  command.value = "";

  const answer = respond(text.toLowerCase());

  addMessage(answer, "nova");
  speak(answer);
}

function startListening() {
  const Recognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

  if (!Recognition) {
    addMessage("Voice recognition is unavailable in this browser.", "nova");
    return;
  }

  const recognition = new Recognition();
  recognition.lang = "en-US";

  recognition.onresult = function(event) {
    command.value = event.results[0][0].transcript;
    sendCommand();
  };

  recognition.onerror = function() {
    addMessage("Please try speaking again.", "nova");
  };

  recognition.start();
}

command.addEventListener("keydown", function(event) {
  if (event.key === "Enter") {
    sendCommand();
  }
});

document.getElementById("send").addEventListener("click", sendCommand);

document.getElementById("mic").addEventListener("click", startListening);
