exports.handler = async function () {
  return {
    statusCode: 200,
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      reply: "Hello! I'm NOVA. My secure AI connection is being prepared."
    })
  };
};
