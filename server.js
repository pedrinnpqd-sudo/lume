const http = require('http');
const fs = require('fs');
const path = require('path');

const KEY = process.env.ANTHROPIC_API_KEY;
const MODEL = process.env.MODEL || 'claude-haiku-5-5';
const POR_PESSOA = 5;                              // pedidos por IP por dia (plano grátis)
const TOTAL = Number(process.env.MAX_DIA || 100);  // teto do site por dia, para controlar o custo
if (!KEY) { console.error('Defina ANTHROPIC_API_KEY'); process.exit(1); }

let dia = '', usos = new Map(), total = 0;
function permitido(ip) {
  const hoje = new Date().toISOString().slice(0, 10);
  if (hoje !== dia) { dia = hoje; usos = new Map(); total = 0; }
  const n = usos.get(ip) || 0;
  if (n >= POR_PESSOA || total >= TOTAL) return false;
  usos.set(ip, n + 1); total++;
  return true;
}

function responder(res, status, dados) {
  res.writeHead(status, { 'content-type': 'application/json' });
  res.end(JSON.stringify(dados));
}

http.createServer((req, res) => {
  if (req.method === 'GET' && req.url === '/') {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    return res.end(fs.readFileSync(path.join(__dirname, 'index.html')));
  }
  if (req.method !== 'POST' || req.url !== '/api/gerar') return responder(res, 404, {});

  let corpo = '';
  req.on('data', c => { corpo += c; if (corpo.length > 100000) req.destroy(); });
  req.on('end', async () => {
    try {
      const { prompt } = JSON.parse(corpo);
      if (typeof prompt !== 'string' || !prompt) return responder(res, 400, {});
      // atrás do proxy da hospedagem, o último endereço da lista é o mais confiável
      const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress).split(',').pop().trim();
      if (!permitido(ip)) return responder(res, 429, {});

      const r = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'x-api-key': KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
        body: JSON.stringify({ model: MODEL, max_tokens: 8000, messages: [{ role: 'user', content: prompt }] })
      });
      const d = await r.json();
      if (!r.ok) { console.error(d); return responder(res, 502, {}); }
      const text = d.content.filter(b => b.type === 'text').map(b => b.text).join('');
      responder(res, 200, { text, truncated: d.stop_reason === 'max_tokens' });
    } catch (e) {
      console.error(e);
      responder(res, 500, {});
    }
  });
}).listen(process.env.PORT || 3000, () => console.log('Lume no ar'));
