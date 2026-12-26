
exports.handler = async function (event) {
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        reply: "Hello! I'm NOVA. My backend is working!"
      })
    };
  }

  try {
    const data = JSON.parse(event.body || "{}");
    const message = String(data.message || "").trim();

    if (!message) {
      return {
        statusCode: 400,
        body: JSON.stringify({
          error: "Please enter a message."
        })
      };
    }

    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        reply: "NOVA received your message: " + message +
          ". My real AI connection is not active yet."
      })
    };
  } catch (error) {
    return {
      statusCode: 400,
      body: JSON.stringify({
        error: "Invalid message."
      })
    };
  }
};
