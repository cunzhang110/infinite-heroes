const json = (res, status, body) => {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
};

const blobToDataUrl = async (blob) => {
  const bytes = Buffer.from(await blob.arrayBuffer());
  const mimeType = blob.type || 'image/png';
  const base64 = bytes.toString('base64');

  return {
    imageUrl: `data:${mimeType};base64,${base64}`,
    mimeType,
    base64,
  };
};

const parseImagePayload = async (payload) => {
  const parts = payload?.candidates?.flatMap((candidate) => candidate?.content?.parts || []) || [];
  const imagePart = parts.find((part) => part?.url || part?.b64_json || part?.inline_data?.data || part?.inlineData?.data);

  if (!imagePart) {
    throw new Error('Image payload did not contain an image part.');
  }

  if (imagePart.url) {
    const imageResponse = await fetch(imagePart.url);
    if (!imageResponse.ok) {
      throw new Error(`Failed to fetch generated image: ${imageResponse.status}`);
    }

    return blobToDataUrl(await imageResponse.blob());
  }

  const base64 = imagePart.b64_json || imagePart.inline_data?.data || imagePart.inlineData?.data;
  const mimeType = imagePart.inline_data?.mime_type || imagePart.inlineData?.mimeType || 'image/png';

  if (!base64) {
    throw new Error('Image payload did not contain usable base64 image data.');
  }

  return {
    imageUrl: `data:${mimeType};base64,${base64}`,
    base64,
    mimeType,
  };
};

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return json(res, 405, { error: 'Method not allowed' });
  }

  const { apiKey, model, parts, aspectRatio } = req.body || {};
  const effectiveApiKey = apiKey || process.env.THIRD_PARTY_IMAGE_API_KEY;

  if (!effectiveApiKey) {
    return json(res, 400, { error: 'Missing third-party image API key.' });
  }

  if (!model || !Array.isArray(parts) || parts.length === 0) {
    return json(res, 400, { error: 'Missing model or image prompt parts.' });
  }

  try {
    const response = await fetch(`https://api.302.ai/google/v1/models/${encodeURIComponent(model)}?response_format=url`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${effectiveApiKey}`,
      },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts,
          },
        ],
        generationConfig: {
          responseModalities: ['TEXT', 'IMAGE'],
          imageConfig: aspectRatio ? { aspectRatio } : undefined,
        },
      }),
    });

    const payload = await response.json();

    if (!response.ok) {
      return json(res, response.status, {
        error: payload?.error?.message || 'Third-party image request failed.',
      });
    }

    return json(res, 200, await parseImagePayload(payload));
  } catch (error) {
    return json(res, 500, {
      error: error instanceof Error ? error.message : 'Image proxy failed.',
    });
  }
};
