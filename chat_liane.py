#!/usr/bin/env python3
"""
chat_liane.py — Interface de chat local para testar o Agente Liane
Uso: python3 chat_liane.py
Acesse: http://localhost:3000
"""

import json, time, uuid, threading, datetime
import urllib.request, urllib.error
from http.server import HTTPServer, BaseHTTPRequestHandler

N8N_URL    = 'https://automacao-target-n8n.vr4mar.easypanel.host'
N8N_KEY    = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJjNGY1MjZjMy1hODQ2LTRlYzEtYTAwZS04MWMwNzExZjNlODgiLCJpc3MiOiJuOG4iLCJhdWQiOiJwdWJsaWMtYXBpIiwianRpIjoiYThiZmRkNDQtYzkxZS00OWIyLWE0MzQtYmI1OGFkOTA2Y2UyIiwiaWF0IjoxNzgyMjE1ODAxfQ.BX9HmDJhRUisvQbSEoXeC_uUit9cvph0msw1BiL8_BY'
WF_ID      = 'yOoSENTaefl3NPxr'
WEBHOOK    = f'{N8N_URL}/webhook/evolution-webhook'
TEST_PHONE = '5511900000001'  # Número falso — não existe no WhatsApp

_pending: dict = {}
_lock = threading.Lock()


# ── N8N helpers ───────────────────────────────────────────────────────────────

def n8n_api(path):
    req = urllib.request.Request(
        f'{N8N_URL}{path}',
        headers={'X-N8N-API-KEY': N8N_KEY}
    )
    try:
        with urllib.request.urlopen(req, timeout=15) as r:
            return json.loads(r.read())
    except Exception:
        return None


def make_payload(text):
    mid = uuid.uuid4().hex[:16].upper()
    # Formato exato que a Evolution API envia — N8N embala em json.body automaticamente
    return {
        'event':    'messages.upsert',
        'instance': 'Teste Local',
        'data': {
            'key': {
                'id':        mid,
                'remoteJid': f'{TEST_PHONE}@s.whatsapp.net',
                'fromMe':    False,
            },
            'pushName':        'Teste Local',
            'message':         {'conversation': text},
            'messageType':     'conversation',
            'messageTimestamp': int(time.time()),
        }
    }


def post_webhook(text):
    data = json.dumps(make_payload(text)).encode()
    req  = urllib.request.Request(
        WEBHOOK, data=data,
        headers={'Content-Type': 'application/json'}
    )
    try:
        with urllib.request.urlopen(req, timeout=10) as r:
            r.read()
        return True, time.time()
    except Exception:
        return False, time.time()


def extract_messages(execution):
    try:
        run_data = execution['data']['resultData']['runData']

        # Primary: Break Response node (output already split into bubbles)
        br = run_data.get('Break Response', [])
        if br:
            items = br[0]['data']['main'][0]
            msgs  = [i['json']['message'] for i in items
                     if i.get('json', {}).get('message')]
            if msgs:
                return msgs

        # Fallback: raw agent output node
        for key in ('Agente - Liane', 'AI Agent'):
            ag = run_data.get(key, [])
            if ag:
                items = ag[0]['data']['main'][0]
                for i in items:
                    out = i.get('json', {}).get('output', '')
                    if out:
                        return [out]
    except Exception:
        pass
    return None


def poll_response(since_ts, max_wait=55):
    """Poll N8N executions API até achar uma execução completada após since_ts."""
    deadline = time.time() + max_wait
    checked  = set()

    while time.time() < deadline:
        result = n8n_api(f'/api/v1/executions?workflowId={WF_ID}&limit=5')
        if result and 'data' in result:
            for ex in result['data']:
                ex_id  = ex.get('id')
                status = ex.get('status', '')
                started = ex.get('startedAt', '')

                if ex_id in checked or status == 'running':
                    continue

                try:
                    dt    = datetime.datetime.fromisoformat(started.replace('Z', '+00:00'))
                    ex_ts = dt.timestamp()
                except Exception:
                    continue

                if ex_ts < since_ts - 5:
                    continue

                if status in ('success', 'error', 'crashed'):
                    checked.add(ex_id)
                    full = n8n_api(f'/api/v1/executions/{ex_id}?includeData=true')
                    if full:
                        msgs = extract_messages(full)
                        if msgs:
                            return msgs

        time.sleep(2)
    return None


# ── HTML ─────────────────────────────────────────────────────────────────────

HTML = '''<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Chat Liane · Teste Local</title>
<style>
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  body {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    background: #ECE5DD;
    height: 100dvh;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  /* ── Header ── */
  .header {
    background: #075E54;
    color: white;
    padding: 10px 16px;
    display: flex;
    align-items: center;
    gap: 12px;
    box-shadow: 0 2px 6px rgba(0,0,0,.35);
    flex-shrink: 0;
    z-index: 10;
  }
  .avatar {
    width: 42px; height: 42px;
    border-radius: 50%;
    background: #25D366;
    display: flex; align-items: center; justify-content: center;
    font-size: 20px; font-weight: 700;
    flex-shrink: 0;
    user-select: none;
  }
  .header-info h1 { font-size: 16px; font-weight: 600; }
  .header-sub    { font-size: 12px; color: rgba(255,255,255,.75); margin-top: 1px; }

  /* ── Chat area ── */
  .chat {
    flex: 1;
    overflow-y: auto;
    padding: 12px 14px 6px;
    display: flex;
    flex-direction: column;
    gap: 3px;
    scroll-behavior: smooth;
  }

  /* ── System tag ── */
  .sys {
    align-self: center;
    background: rgba(0,0,0,.12);
    color: #555;
    font-size: 11.5px;
    padding: 4px 14px;
    border-radius: 10px;
    margin: 4px 0;
    text-align: center;
    max-width: 88%;
  }

  /* ── Bubbles ── */
  .row { display: flex; }
  .row.user  { justify-content: flex-end; }
  .row.agent { justify-content: flex-start; }

  .bubble {
    max-width: 74%;
    padding: 7px 11px 5px;
    font-size: 14px;
    line-height: 1.55;
    position: relative;
    word-break: break-word;
    white-space: pre-wrap;
    animation: pop .18s ease;
  }
  @keyframes pop {
    from { opacity: 0; transform: scale(.92) translateY(4px); }
    to   { opacity: 1; transform: none; }
  }

  .row.user  .bubble {
    background: #DCF8C6;
    border-radius: 8px 0 8px 8px;
  }
  .row.agent .bubble {
    background: #fff;
    border-radius: 0 8px 8px 8px;
    box-shadow: 0 1px 2px rgba(0,0,0,.1);
  }

  .time {
    font-size: 10.5px;
    color: #aaa;
    text-align: right;
    margin-top: 3px;
    display: block;
  }
  .row.user .time { color: #7BC47B; }

  /* ── Typing dots ── */
  .typing {
    background: #fff;
    border-radius: 0 8px 8px 8px;
    padding: 12px 16px;
    display: inline-flex;
    gap: 5px;
    align-items: center;
    box-shadow: 0 1px 2px rgba(0,0,0,.1);
  }
  .typing span {
    width: 8px; height: 8px;
    border-radius: 50%;
    background: #bbb;
    animation: blink 1.4s ease-in-out infinite;
  }
  .typing span:nth-child(2) { animation-delay: .22s; }
  .typing span:nth-child(3) { animation-delay: .44s; }
  @keyframes blink {
    0%, 60%, 100% { transform: translateY(0); opacity: .8; }
    30%           { transform: translateY(-6px); opacity: 1; }
  }

  /* ── Input bar ── */
  .bar {
    background: #F0F0F0;
    padding: 8px 10px;
    display: flex;
    gap: 8px;
    align-items: flex-end;
    flex-shrink: 0;
    border-top: 1px solid #ddd;
  }
  .input-wrap {
    flex: 1;
    background: white;
    border-radius: 24px;
    padding: 9px 16px;
    max-height: 120px;
    overflow-y: auto;
  }
  #msg {
    width: 100%;
    border: none;
    outline: none;
    resize: none;
    font-size: 14.5px;
    font-family: inherit;
    line-height: 1.45;
    background: transparent;
    max-height: 100px;
  }
  .send {
    width: 46px; height: 46px;
    border-radius: 50%;
    background: #128C7E;
    border: none;
    cursor: pointer;
    color: white;
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0;
    transition: background .15s;
  }
  .send:hover:not(:disabled) { background: #075E54; }
  .send:disabled { background: #aaa; cursor: not-allowed; }

  /* Badge */
  .badge {
    display: inline-block;
    background: #25D366;
    color: white;
    font-size: 10px;
    padding: 1px 6px;
    border-radius: 8px;
    margin-left: 6px;
    vertical-align: middle;
    font-weight: 600;
    letter-spacing: .4px;
  }
</style>
</head>
<body>

<div class="header">
  <div class="avatar">L</div>
  <div class="header-info">
    <h1>Liane <span class="badge">TESTE</span></h1>
    <div class="header-sub" id="sub">SDR + Closer · Target AgroTech</div>
  </div>
</div>

<div class="chat" id="chat">
  <div class="sys">🔒 Ambiente de teste local · mensagens não chegam ao WhatsApp real</div>
  <div class="sys">Número simulado: ''' + TEST_PHONE + '''</div>
</div>

<div class="bar">
  <div class="input-wrap">
    <textarea id="msg" placeholder="Digite uma mensagem..." rows="1"></textarea>
  </div>
  <button class="send" id="btn" onclick="send()">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
    </svg>
  </button>
</div>

<script>
const chat = document.getElementById('chat');
const msg  = document.getElementById('msg');
const btn  = document.getElementById('btn');
const sub  = document.getElementById('sub');
let busy   = false;

msg.addEventListener('input', () => {
  msg.style.height = 'auto';
  msg.style.height = Math.min(msg.scrollHeight, 100) + 'px';
});

msg.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if (!busy) send(); }
});

function ts() {
  return new Date().toLocaleTimeString('pt-BR', {hour:'2-digit', minute:'2-digit'});
}

function addBubble(text, who, t) {
  const row = document.createElement('div');
  row.className = 'row ' + who;
  const b = document.createElement('div');
  b.className = 'bubble';
  b.textContent = text;
  const tm = document.createElement('span');
  tm.className = 'time';
  tm.textContent = t || ts();
  b.appendChild(tm);
  row.appendChild(b);
  chat.appendChild(row);
  scroll();
}

function addTyping() {
  const row = document.createElement('div');
  row.className = 'row agent';
  const t = document.createElement('div');
  t.className = 'typing';
  t.innerHTML = '<span></span><span></span><span></span>';
  row.appendChild(t);
  chat.appendChild(row);
  scroll();
  return row;
}

function scroll() { chat.scrollTop = chat.scrollHeight; }
function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function send() {
  const text = msg.value.trim();
  if (!text || busy) return;

  busy = true;
  btn.disabled = true;
  sub.textContent = 'Enviando...';

  addBubble(text, 'user');
  msg.value = '';
  msg.style.height = 'auto';

  const typing = addTyping();
  sub.textContent = 'Liane está digitando...';

  let rid;
  try {
    const res = await fetch('/send', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({message: text})
    });
    if (!res.ok) throw new Error('send failed');
    ({request_id: rid} = await res.json());
  } catch {
    typing.remove();
    addBubble('❌ Erro ao conectar ao servidor local.', 'agent');
    reset(); return;
  }

  const responseTs = ts();
  await poll(rid, typing, responseTs);
  reset();
}

async function poll(rid, typing, responseTs) {
  for (let i = 0; i < 35; i++) {
    await sleep(2000);
    try {
      const r = await fetch('/status/' + rid);
      const d = await r.json();
      if (d.status === 'done' || d.status === 'timeout' || d.status === 'error') {
        typing.remove();
        for (const m of (d.messages || ['Sem resposta'])) {
          addBubble(m, 'agent', responseTs);
          await sleep(350);
        }
        return;
      }
    } catch { /* retry */ }
  }
  typing.remove();
  addBubble('⚠️ Sem resposta em 70s. Verifique o N8N.', 'agent');
}

function reset() {
  busy = false;
  btn.disabled = false;
  sub.textContent = 'SDR + Closer · Target AgroTech';
  msg.focus();
}

// Focus on load
window.onload = () => msg.focus();
</script>
</body>
</html>
'''


# ── HTTP Handler ──────────────────────────────────────────────────────────────

class Handler(BaseHTTPRequestHandler):
    def log_message(self, *a): pass

    def _json(self, code, obj):
        body = json.dumps(obj, ensure_ascii=False).encode()
        self.send_response(code)
        self.send_header('Content-Type',   'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Access-Control-Allow-Origin', '*')
        self.end_headers()
        self.wfile.write(body)

    def _html(self, html):
        body = html.encode('utf-8')
        self.send_response(200)
        self.send_header('Content-Type',   'text/html; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin',  '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()

    def do_GET(self):
        if self.path == '/':
            self._html(HTML)
        elif self.path.startswith('/status/'):
            rid = self.path.rsplit('/', 1)[-1]
            with _lock:
                data = dict(_pending.get(rid, {'status': 'not_found'}))
            self._json(200, data)
        else:
            self.send_response(404); self.end_headers()

    def do_POST(self):
        if self.path != '/send':
            self.send_response(404); self.end_headers(); return

        n   = int(self.headers.get('Content-Length', 0))
        raw = self.rfile.read(n)
        try:
            body = json.loads(raw)
        except Exception:
            self._json(400, {'error': 'bad json'}); return

        text = (body.get('message') or '').strip()
        if not text:
            self._json(400, {'error': 'empty'}); return

        rid = uuid.uuid4().hex
        with _lock:
            _pending[rid] = {'status': 'waiting'}

        def worker():
            ok, sent_at = post_webhook(text)
            if not ok:
                with _lock:
                    _pending[rid] = {'status': 'error',
                                     'messages': ['❌ Não consegui conectar ao N8N. Verifique a URL.']}
                return
            msgs = poll_response(sent_at)
            with _lock:
                if msgs:
                    _pending[rid] = {'status': 'done', 'messages': msgs}
                else:
                    _pending[rid] = {
                        'status': 'timeout',
                        'messages': ['⚠️ Sem resposta em 55s. Abra o N8N e veja se a execução rodou.']
                    }

        threading.Thread(target=worker, daemon=True).start()
        self._json(200, {'request_id': rid})


# ── Entry point ───────────────────────────────────────────────────────────────

if __name__ == '__main__':
    port = 3000
    print()
    print('  🤖  Chat Liane — Teste Local')
    print(f'  🌐  http://localhost:{port}')
    print(f'  📱  Número simulado: {TEST_PHONE}')
    print()
    print('  Ctrl+C para parar')
    print()
    server = HTTPServer(('', port), Handler)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print('\n  Servidor parado.')
