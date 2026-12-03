exports.handler = async function(event) {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: JSON.stringify({ error: { message: "Method Not Allowed" } }) };
  }

  try {
    const { prompt, apiKey } = JSON.parse(event.body || "{}");

    if (!apiKey) {
      return { statusCode: 400, body: JSON.stringify({ error: { message: "Lipsește cheia API" } }) };
    }
    const url = "https://googleapis.com";
    
    const url = apiKey.startsWith("AQ.")
      ? "https://aiplatform.googleapis.com/v1/publishers/google/models/gemini-2.5-flash:generateContent"
      : "https://googleapis.com";

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey
      },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: prompt }]
          }
        ]
      })
    });

    const rawText = await response.text();
    let data;
    try {
      data = JSON.parse(rawText);
    } catch (e) {
      return {
        statusCode: 500,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ error: { message: `Răspuns invalid de la Google (${response.status}): ${rawText.slice(0, 150)}` } })
      };
    }

    return {
      statusCode: response.status,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: { message: "Eroare server Netlify: " + error.message } })
    };
  }
};
