// Netlify Function: generate.js
// This function accepts POST { ingredients: "..." } and calls OpenAI ChatCompletion
// Requires environment variable OPENAI_API_KEY to be set in Netlify site settings.
// Node 18+ runtime assumed (fetch available).
exports.handler = async function(event, context) {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }
  const body = JSON.parse(event.body || '{}');
  const ingredients = body.ingredients || '';
  if(!ingredients) return { statusCode: 400, body: JSON.stringify({ error: 'No ingredients provided' }) };

  const apiKey = process.env.OPENAI_API_KEY;
  if(!apiKey){
    return { statusCode: 500, body: JSON.stringify({ error: 'OPENAI_API_KEY not set on server' }) };
  }

  try {
    const prompt = `You are a helpful chef. Given these ingredients, produce a clear recipe title, a short list of ingredients (if additional), and step-by-step instructions. Respond in JSON only with keys: title, ingredients (array), recipe (string). Ingredients input: ${ingredients}`;
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type':'application/json',
        'Authorization': 'Bearer ' + apiKey
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [{role:'system', content:'You are a helpful chef.'},{role:'user', content: prompt}],
        max_tokens: 600,
        temperature: 0.7
      })
    });

    if(!res.ok){
      const t = await res.text();
      return { statusCode: res.status, body: t };
    }
    const data = await res.json();
    // Extract assistant content
    const content = data?.choices?.[0]?.message?.content || '';
    // Try to parse JSON from content (the model was instructed to return JSON)
    let parsed = null;
    try{
      parsed = JSON.parse(content);
    } catch(e){
      // If not strict JSON, attempt to extract a JSON substring
      const match = content.match(/\{[\s\S]*\}/);
      if(match) {
        try{ parsed = JSON.parse(match[0]); } catch(e2){ parsed = null; }
      }
    }
    if(parsed){
      return { statusCode: 200, body: JSON.stringify(parsed) };
    } else {
      // Fallback: return the raw assistant text as 'recipe'
      return { statusCode: 200, body: JSON.stringify({ title: 'AI suggestion', ingredients: [], recipe: content }) };
    }

  } catch(error){
    return { statusCode: 500, body: JSON.stringify({ error: String(error) }) };
  }
};
