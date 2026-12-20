// Ponte (proxy) para a API da Griiip — resolve o CORS pro navegador.
// Deploy no Netlify: esta função fica em /.netlify/functions/griiip
// Uso: /.netlify/functions/griiip?path=/live/session-info/?includeViewers=true
exports.handler = async (event) => {
  const CORS = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Cache-Control': 'no-store',
    'Content-Type': 'application/json; charset=utf-8',
  };
  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers: CORS, body: '' };

  let path = (event.queryStringParameters && event.queryStringParameters.path) || '';
  // segurança: só deixa passar caminhos da API pública da Griiip
  if (!path.startsWith('/')) path = '/' + path;
  if (!/^\/(live|api)\//.test(path)) {
    return { statusCode: 400, headers: CORS, body: JSON.stringify({ error: 'path não permitido' }) };
  }
  try {
    const r = await fetch('https://insights.griiip.com' + path, { headers: { 'Accept': 'application/json' } });
    const body = await r.text();
    return { statusCode: r.status, headers: CORS, body };
  } catch (e) {
    return { statusCode: 502, headers: CORS, body: JSON.stringify({ error: String(e) }) };
  }
};
