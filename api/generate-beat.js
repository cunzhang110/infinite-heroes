const json = (res, status, body) => {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
};

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return json(res, 405, { error: 'Method not allowed' });
  }

  const { apiKey, model, prompt } = req.body || {};
  const effectiveApiKey = apiKey || process.env.GEMINI_API_KEY;

  if (!effectiveApiKey) {
    return json(res, 400, { error: 'Missing Gemini API key.' });
  }

  if (!model || !prompt) {
    return json(res, 400, { error: 'Missing model or prompt.' });
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(effectiveApiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [{ text: prompt }],
            },
          ],
          generationConfig: {
            responseMimeType: 'application/json',
          },
        }),
      }
    );

    const payload = await response.json();

    if (!response.ok) {
      return json(res, response.status, {
        error: payload?.error?.message || 'Gemini text request failed.',
      });
    }

    const text = payload?.candidates?.[0]?.content?.parts
      ?.map((part) => part?.text || '')
      .join('')
      .trim();

    return json(res, 200, { text: text || '{}' });
  } catch (error) {
    return json(res, 500, {
      error: error instanceof Error ? error.message : 'Gemini text proxy failed.',
    });
  }
};
