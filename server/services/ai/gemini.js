const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function generateJson(prompt, responseJsonSchema) {
  if (!process.env.GEMINI_API_KEY || !process.env.GEMINI_MODEL) {
    throw new Error('GEMINI_API_KEY and GEMINI_MODEL must be configured');
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${process.env.GEMINI_MODEL}:generateContent`;
  const body = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.2,
      ...(responseJsonSchema ? { responseJsonSchema } : {}),
    },
  };

  let res;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': process.env.GEMINI_API_KEY,
        },
        body: JSON.stringify(body),
      });
    } catch (err) {
      if (attempt === 1) throw new Error(`AI request failed: ${err.message}`);
      await wait(500);
      continue;
    }

    if (res.ok) break;

    let detail = '';
    try {
      detail = (await res.json()).error?.message || '';
    } catch {
      // Keep the HTTP status when the provider doesn't return a JSON error.
    }

    const retryable = res.status === 429 || res.status >= 500;
    if (retryable && attempt === 0) {
      await wait(500);
      continue;
    }
    throw new Error(`AI request failed (${res.status})${detail ? `: ${detail}` : ''}`);
  }

  const data = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error('AI returned no content');
  }

  try {
    return JSON.parse(text);
  } catch {
    throw new Error('AI returned invalid JSON');
  }
}

module.exports = { generateJson };
