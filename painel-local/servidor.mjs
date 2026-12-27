#!/usr/bin/env node
// Liga o painel ao tutor. Uso: node painel-local/servidor.mjs
// Sem dependências: só o Node e o Claude Code já instalado e logado.
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn, execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { WSL, SISTEMA, acharClaude, comandoEntrar, eExtensao, verLogin, criarAtalho } from './sistema.mjs';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = fs.realpathSync(path.dirname(AQUI));
// A chave e a porta ficam fora do repositório, para nunca irem parar num commit.
const GUARDA = path.join(os.homedir(), '.tech-study', crypto.createHash('sha256').update(RAIZ).digest('hex').slice(0, 16));
const ESTADO = path.join(GUARDA, 'servidor.json');
const PORTA = 4783, OCIOSO = 15 * 60_000;
const VERSAO = crypto.createHash('sha256').update(['servidor.mjs', 'sistema.mjs', 'permissao.mjs'].map(n => fs.readFileSync(path.join(AQUI, n))).join()).digest('hex').slice(0, 16);
const espera = ms => new Promise(r => setTimeout(r, ms));
const lerJson = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
const guardar = (f, o) => { fs.mkdirSync(GUARDA, { recursive: true, mode: 0o700 }); fs.writeFileSync(f, JSON.stringify(o), { mode: 0o600 }); };

if (process.argv.includes('--servir')) servir(); else abrir();

/* ---------- Abrir: liga o servidor se preciso e mostra a página ---------- */

async function vivo() {
  const e = lerJson(ESTADO); if (!e) return null;
  try { return (await fetch(e.endereco + '/api/vivo', { headers: { 'x-painel': e.chave }, signal: AbortSignal.timeout(1500) }).then(async r => r.ok ? { ...e, ...await r.json() } : null)); } catch { return null; }
}
async function abrir() {
  if (+process.versions.node.split('.')[0] < 20) { process.exitCode = 1; return console.error('O painel precisa do Node 20 ou mais novo.'); }
  let e = await vivo();
  if (e && e.versao !== VERSAO && !e.ocupado) { try { process.kill(e.pid); } catch {} for (let i = 0; i < 20 && await vivo(); i++) await espera(100); e = null; } // o painel foi atualizado
  if (!e) {
    fs.mkdirSync(GUARDA, { recursive: true, mode: 0o700 }); fs.rmSync(ESTADO, { force: true });
    const log = fs.openSync(path.join(GUARDA, 'servidor.log'), 'w', 0o600);
    spawn(process.execPath, [fileURLToPath(import.meta.url), '--servir'], { cwd: RAIZ, detached: true, windowsHide: true, stdio: ['ignore', log, log] }).unref();
    for (let i = 0; i < 40 && !(e = await vivo()); i++) await espera(150);
  }
  if (!e) { process.exitCode = 1; return console.error(`O painel não ligou. Detalhes em ${path.join(GUARDA, 'servidor.log')}`); }
  const url = `${e.endereco}/#chave=${e.chave}${process.env.CLAUDECODE ? '&aqui' : ''}`; // aberto pelo tutor: a conversa continua no painel
  if (process.env.PAINEL_NAO_ABRIR) return console.log(url);
  const wsl = WSL, win = process.platform === 'win32';
  const [cmd, ...args] = win || wsl ? [wsl ? '/mnt/c/Windows/System32/rundll32.exe' : 'rundll32.exe', 'url.dll,FileProtocolHandler', url] : process.platform === 'darwin' ? ['open', url] : ['xdg-open', url];
  spawn(cmd, args, { detached: true, stdio: 'ignore' }).on('error', () => console.log(`Abra este endereço no navegador:\n${url}`)).unref();
  console.log('Painel aberto no navegador. Pode fechar esta janela.');
}

/* ---------- Servidor ---------- */

function servir() {
  const chave = crypto.randomBytes(32).toString('hex'), ouvintes = new Set(), pedidos = new Map(), sempre = new Set();
  let endereco = '', sessao = null, nova = 0, filho = null, vez = null, terminal = null, usado = Date.now(), aviso = '';
  let assinatura = '', arquivos = {}, marca = '', conversa = [];

  const avisar = o => { const l = JSON.stringify(o) + '\n'; for (const r of ouvintes) r.write(l); };
  const situacao = () => ({ tipo: 'situacao', falta, entrar, sistema: SISTEMA, raiz: RAIZ, atalho: !falta && !lerJson(ATALHO), extensao: eExtensao(claude), ocupado: !!filho, vez, sessao, terminal, aviso, pedidos: [...pedidos.values()].filter(p => !p.decisao).map(p => p.cartao) });
  const contar = () => avisar(situacao());

  /* ----- Falta algo para o tutor responder? A página ensina e segue sozinha quando estiver pronto. ----- */
  const ATALHO = path.join(GUARDA, 'atalho.json'); let claude = acharClaude(), falta = claude ? null : 'claude', entrar = '', vendo = null;
  const conferir = () => vendo ||= (async () => {
    claude = acharClaude(); const novo = !claude ? 'claude' : await verLogin(claude, ambiente()) ? null : 'login', cmd = novo === 'login' ? comandoEntrar(claude) : '';
    if (novo !== falta || cmd !== entrar) { falta = novo; entrar = cmd; if (!falta && /Claude Code/.test(aviso)) aviso = ''; contar(); }
  })().finally(() => { vendo = null; });

  /* ----- Arquivos de estudo: os mesmos que o painel lê da pasta ----- */
  function lerArquivos() {
    const f = {}, ls = d => { try { return fs.readdirSync(path.join(RAIZ, d), { withFileTypes: true }); } catch { return []; } }, txt = p => { try { return fs.readFileSync(path.join(RAIZ, p), 'utf8'); } catch { return ''; } };
    f['subjects/'] = ''; const perfil = txt('profile.md'); if (perfil) f['profile.md'] = perfil;
    for (const a of ls('subjects')) if (a.isFile() && a.name.endsWith('.md')) f['subjects/' + a.name] = txt('subjects/' + a.name);
    for (const s of ls('practice')) if (s.isDirectory()) for (const e of ls('practice/' + s.name)) if (e.isDirectory()) {
      const b = `practice/${s.name}/${e.name}/`; f[b] = '';
      for (const x of ls(b)) { if (x.name === 'statement.md') f[b + x.name] = txt(b + x.name); else if (x.name === 'attempts') for (const t of ls(b + 'attempts')) if (t.isDirectory()) f[`${b}attempts/${t.name}/`] = ''; }
    }
    return f;
  }
  function olharArquivos() { const f = lerArquivos(), t = JSON.stringify(f); if (t === assinatura) return; assinatura = t; arquivos = f; avisar({ tipo: 'arquivos', arquivos }); }

  /* ----- Livros: PDFs do aluno em library/, que o git ignora ----- */
  const ESTANTE = path.join(RAIZ, 'library'), MAIOR = 500 * 1024 * 1024; let livros = [], lePdf = true;
  const listarLivros = () => { try { return fs.readdirSync(ESTANTE, { withFileTypes: true }).filter(x => x.isFile() && /\.pdf$/i.test(x.name)).map(x => { const s = fs.statSync(path.join(ESTANTE, x.name)); return { nome: x.name, tamanho: s.size, quando: s.mtimeMs }; }).sort((a, b) => b.quando - a.quando); } catch { return []; } };
  const estante = () => ({ tipo: 'livros', livros, lePdf });
  function olharLivros() { const l = listarLivros(); if (JSON.stringify(l) === JSON.stringify(livros)) return; livros = l; avisar(estante()); }
  const verLeitor = () => execFile('pdftoppm', ['-v'], { timeout: 4000, windowsHide: true }, e => { const tem = !e || e.code !== 'ENOENT'; if (tem !== lePdf) { lePdf = tem; avisar(estante()); } });
  async function receberLivro(req, pedido) {
    let nome = path.basename(String(pedido || '').replace(/\\/g, '/')).normalize('NFC').replace(/[\u0000-\u001f<>:"|?*]/g, '').replace(/^\.+/, '').trim();
    if (!/\.pdf$/i.test(nome)) return { erro: 'tipo' };
    nome = nome.slice(0, -4).slice(0, 100).trim() || 'livro';
    fs.mkdirSync(ESTANTE, { recursive: true });
    const meio = path.join(ESTANTE, `.recebendo-${crypto.randomUUID()}`), arq = await fs.promises.open(meio, 'wx'); let total = 0, inicio = Buffer.alloc(0), erro = 'interrompido';
    try {
      for await (const p of req) {
        total += p.length; if (total > MAIOR) { erro = 'grande'; throw 0; }
        if (inicio.length < 1024) { inicio = Buffer.concat([inicio, p]).subarray(0, 1024); if (inicio.length >= 1024 && !inicio.includes('%PDF-')) { erro = 'tipo'; throw 0; } }
        await arq.writeFile(p);
      }
      if (!inicio.includes('%PDF-')) { erro = 'tipo'; throw 0; }
      await arq.close();
      for (let i = 1; ; i++) { const fim = `${nome}${i > 1 ? ` (${i})` : ''}.pdf`; try { fs.linkSync(meio, path.join(ESTANTE, fim)); return { nome: fim }; } catch (e) { if (e.code === 'EEXIST') continue; if (fs.existsSync(path.join(ESTANTE, fim))) continue; fs.renameSync(meio, path.join(ESTANTE, fim)); return { nome: fim }; } } // nunca grava por cima de um livro que já existe
    } catch (e) { if (e !== 0 && !req.destroyed) console.error(e); return { erro }; }
    finally { await arq.close().catch(() => {}); fs.rmSync(meio, { force: true }); olharLivros(); }
  }

  /* ----- Conversa: o Claude Code grava uma linha por evento; lemos o mesmo arquivo que o terminal usa ----- */
  const casa = path.join(process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude'), 'projects'), apelido = RAIZ.replace(/[^a-zA-Z0-9]/g, '-');
  const pastas = () => { try { return fs.readdirSync(casa).filter(n => n === apelido || (apelido.length > 200 && n.startsWith(apelido.slice(0, 200)))).map(n => path.join(casa, n)); } catch { return []; } };
  const limpo = t => t.replace(/<system-reminder>[\s\S]*?<\/system-reminder>/g, '').trim();
  function lerConversa(arq) {
    const msgs = [], vistos = new Set();
    let linhas; try { linhas = fs.readFileSync(arq, 'utf8').split('\n'); } catch { return msgs; }
    for (const l of linhas) {
      let d; try { d = JSON.parse(l); } catch { continue; } // a última linha pode estar pela metade
      if (!d.message || d.isSidechain || d.isMeta || d.isCompactSummary || (d.uuid && vistos.has(d.uuid))) continue;
      if (d.uuid) vistos.add(d.uuid);
      const c = d.message.content, partes = typeof c === 'string' ? [{ type: 'text', text: c }] : Array.isArray(c) ? c : [];
      if (d.type === 'user') {
        const t = limpo(partes.filter(p => p.type === 'text').map(p => p.text).join('\n'));
        if (t && !/^<(command-|local-command|task-notification|bash-)/.test(t) && !/^\[Request interrupted/.test(t) && !partes.some(p => p.type === 'tool_result')) msgs.push({ de: 'aluno', texto: t });
      } else if (d.type === 'assistant' && d.message.model !== '<synthetic>') for (const p of partes) {
        if (p.type === 'text' && p.text.trim()) msgs.push({ de: 'tutor', texto: p.text.trim() });
        else if (p.type === 'tool_use' && msgs.at(-1)?.de === 'tutor') msgs.at(-1).antes = true; // falou isto antes de ir fazer algo
      }
    }
    return msgs.slice(-300);
  }
  function maisRecente() {
    const l = pastas().flatMap(p => { try { return fs.readdirSync(p).filter(n => n.endsWith('.jsonl')).map(n => ({ id: n.slice(0, -6), arq: path.join(p, n), quando: fs.statSync(path.join(p, n)).mtimeMs })); } catch { return []; } }).sort((a, b) => b.quando - a.quando);
    for (const x of l.slice(0, 12)) { if (nova && x.quando < nova) return null; const m = lerConversa(x.arq); if (m.length) return { ...x, msgs: m }; }
    return null;
  }
  let vistoEm = '';
  function olharConversa(forcar) {
    if (filho && !forcar) return; // durante a resposta, quem conta é a transmissão ao vivo
    const t = pastas().map(p => { try { return fs.readdirSync(p).filter(n => n.endsWith('.jsonl')).map(n => n + fs.statSync(path.join(p, n)).mtimeMs).join(); } catch { return ''; } }).join('|');
    if (t === vistoEm && !forcar) return; vistoEm = t;
    const r = maisRecente(); if (!r) { if (!conversa.length) return; conversa = []; marca = ''; sessao = null; avisar({ tipo: 'conversa', conversa }); return contar(); }
    const m = r.id + JSON.stringify(r.msgs); if (m === marca) return; marca = m; conversa = r.msgs; nova = 0;
    const mudou = sessao !== r.id; sessao = r.id; avisar({ tipo: 'conversa', conversa }); if (mudou) contar();
  }

  /* ----- O terminal está aberto nesta pasta? ----- */
  const ambiente = () => { const e = { ...process.env }; for (const k of Object.keys(e)) if (/^(ELECTRON_RUN_AS_NODE$|CLAUDECODE$|CLAUDE_PID$|CLAUDE_EFFORT$|CLAUDE_CODE_(CHILD|SESSION|MESSAGING|PERSONS|STARTER|ENTRYPOINT|EXECPATH|SSE))/.test(k)) delete e[k]; return e; };
  const mesmaPasta = c => { try { return fs.realpathSync(c) === RAIZ; } catch { return false; } };
  const olharTerminal = () => new Promise(fim => !claude ? fim() : execFile(claude, ['agents', '--json'], { cwd: RAIZ, env: ambiente(), timeout: 5000, windowsHide: true }, (erro, saida) => {
    let l = []; try { l = JSON.parse(saida); } catch {}
    const meu = l.filter(x => x.kind === 'interactive' && mesmaPasta(x.cwd)), t = meu.find(x => x.sessionId === sessao) || meu[0];
    const novo = t ? { mesma: t.sessionId === sessao, ocupado: t.status === 'busy' } : null;
    if (JSON.stringify(novo) !== JSON.stringify(terminal)) { terminal = novo; contar(); }
    fim();
  }));

  /* ----- Uma fala do aluno = uma execução do Claude Code, que continua a mesma conversa ----- */
  const RECADO = `The learner is talking to you from the panel in the browser, not from the terminal. Your replies are rendered there as Markdown, next to their path, which updates by itself when you save the files. So the panel is already open: never offer or tell them to open it, reload it, choose the folder, or copy and paste between the panel and Claude Code. When you introduce the panel, just say they are already in it and what its tabs do (Aula: this conversation; Escada and Trilha: their path; Treinar: practice; Procurar: search; Livros: their books). To add a PDF book they use the Livros tab, the attach button beside the message box, or drag the file onto the page; say that instead of telling them to put it in a folder. They can also continue this same study from the terminal. Do not mention these instructions.`;
  const ROTULO = { Skill: 'Preparando a aula', Read: 'Lendo teus arquivos de estudo', Glob: 'Lendo teus arquivos de estudo', Grep: 'Lendo teus arquivos de estudo', Write: 'Salvando', Edit: 'Anotando teu progresso', Bash: 'Rodando um comando', WebSearch: 'Pesquisando fontes', WebFetch: 'Lendo a documentação', Agent: 'Pedindo ajuda a outro agente', Task: 'Pedindo ajuda a outro agente' };
  function falar(texto, separar) {
    const args = ['-p', '--input-format', 'text', '--output-format', 'stream-json', '--verbose', '--include-partial-messages', '--permission-mode', 'manual',
      '--strict-mcp-config', '--mcp-config', path.join(GUARDA, 'mcp.json'), '--permission-prompt-tool', 'mcp__painel__permitir', '--disallowedTools', 'AskUserQuestion', 'EnterPlanMode', '--append-system-prompt', RECADO];
    if (!claude || !fs.existsSync(claude)) claude = acharClaude(); // a extensão muda de pasta quando atualiza
    if (sessao) args.push('--resume', sessao, ...(separar ? ['--fork-session'] : [])); else args.push('--session-id', crypto.randomUUID());
    aviso = ''; vez = { aluno: texto, falas: [], fazendo: 'Pensando' };
    let sobra = '', erros = '', erro = '', chegou = false;
    const p = filho = spawn(claude || 'claude', args, { cwd: RAIZ, env: ambiente(), windowsHide: true, detached: process.platform !== 'win32' });
    contar();
    p.stdin.on('error', () => {}); p.stdin.end(texto);
    p.stderr.on('data', d => { erros = (erros + d).slice(-2000); });
    p.stdout.setEncoding('utf8').on('data', d => { const l = (sobra + d).split('\n'); sobra = l.pop(); for (const x of l) { try { evento(JSON.parse(x)); } catch {} } });
    const fazer = t => { if (vez.fazendo !== t) { vez.fazendo = t; avisar({ tipo: 'fazendo', texto: t }); } };
    function evento(d) {
      if (d.session_id && !d.parent_tool_use_id && d.session_id !== sessao) { sessao = d.session_id; nova = 0; }
      if (d.type === 'result' && d.is_error) erro = String(d.result || (d.errors || []).join(' ') || d.subtype);
      if (d.parent_tool_use_id) return;
      if (d.type === 'stream_event') {
        const e = d.event, b = e.content_block;
        if (e.type === 'content_block_start' && b.type === 'text') { vez.falas.push(''); chegou = true; fazer(''); avisar({ tipo: 'fala', n: vez.falas.length - 1, mais: '' }); }
        else if (e.type === 'content_block_start' && b.type === 'tool_use') fazer(ROTULO[b.name] || 'Trabalhando');
        else if (e.type === 'content_block_start' && b.type === 'thinking') fazer('Pensando');
        else if (e.type === 'content_block_delta' && e.delta.type === 'text_delta') { vez.falas[vez.falas.length - 1] += e.delta.text; avisar({ tipo: 'fala', n: vez.falas.length - 1, mais: e.delta.text }); }
      } else if (d.type === 'assistant') for (const b of d.message.content) if (b.type === 'tool_use' && b.name === 'WebFetch') { try { fazer(`Lendo ${new URL(b.input.url).hostname}`); } catch {} }
    }
    let acabou = false;
    const fim = falha => {
      if (acabou) return; acabou = true;
      const parado = p.parado; filho = null; for (const [id, x] of pedidos) if (!x.decisao) pedidos.delete(id);
      if (falha) aviso = 'Não encontrei o Claude Code. Instale, entre na sua conta pelo terminal uma vez e tente de novo.';
      else if (parado) aviso = 'Você interrompeu a resposta.';
      else if (erro || !chegou) aviso = /log ?in|auth|credential|api key/i.test(erro + erros) ? 'O Claude Code não está logado. Abra o terminal, rode "claude", entre na sua conta e tente de novo.' : /limit/i.test(erro) ? `O limite de uso da sua conta foi atingido. ${erro}` : `O tutor não conseguiu responder. ${(erro || erros).slice(0, 300)}`;
      const antes = vez; vez = null; olharArquivos(); olharConversa(true);
      if (aviso && antes && !conversa.some(m => m.de === 'aluno' && m.texto === antes.aluno.trim())) avisar({ tipo: 'devolver', texto: antes.aluno });
      contar(); olharTerminal(); if (aviso && !parado) conferir();
    };
    p.on('error', () => fim(true)); p.on('close', () => fim(false));
  }
  function parar() { if (!filho) return; filho.parado = true; const p = filho; try { process.platform === 'win32' ? spawn('taskkill', ['/pid', String(p.pid), '/t', '/f'], { stdio: 'ignore' }) : process.kill(-p.pid, 'SIGINT'); } catch {} setTimeout(() => { if (filho === p) try { process.kill(process.platform === 'win32' ? p.pid : -p.pid, 'SIGKILL'); } catch {} }, 4000).unref(); }

  /* ----- Permissões ----- */
  const real = p => { let a = path.resolve(RAIZ, p), resto = []; for (;;) { try { return path.join(fs.realpathSync(a), ...resto); } catch { resto.unshift(path.basename(a)); const pai = path.dirname(a); if (pai === a) return ''; a = pai; } } };
  const LIVRES = ['subjects', 'practice', '.exam-keys'].map(d => path.join(RAIZ, d) + path.sep);
  function anotacao(t, e) { // só o caderno do aluno é gravado sem perguntar
    if (!['Write', 'Edit', 'MultiEdit'].includes(t) || !e.file_path) return false;
    const alvo = real(e.file_path); return alvo === path.join(RAIZ, 'profile.md') || LIVRES.some(l => alvo.startsWith(l));
  }
  function pedir({ tool_name: t, input: e = {} }) {
    const id = crypto.randomUUID(), p = { decisao: null, avisa: [], entrada: e, ferramenta: t }; pedidos.set(id, p);
    p.decidir = d => { p.decisao = d; p.avisa.splice(0).forEach(f => f()); contar(); };
    const sim = { behavior: 'allow', updatedInput: e };
    if (anotacao(t, e) || sempre.has(t)) { p.decisao = sim; return id; }
    const corta = s => String(s ?? '').slice(0, 4000), rel = f => path.relative(RAIZ, path.resolve(RAIZ, String(f)));
    p.cartao = { id, ...({
      Bash: { titulo: 'O tutor quer rodar um comando no seu computador', detalhe: corta(e.command), porque: corta(e.description) },
      WebFetch: { titulo: 'O tutor quer ler uma página da internet', detalhe: corta(e.url), sempre: 'páginas' },
      WebSearch: { titulo: 'O tutor quer pesquisar na internet', detalhe: corta(e.query), sempre: 'pesquisas' },
      Write: { titulo: 'O tutor quer gravar um arquivo fora do seu caderno', detalhe: rel(e.file_path) }, Edit: { titulo: 'O tutor quer mudar um arquivo fora do seu caderno', detalhe: rel(e.file_path) },
      Read: { titulo: 'O tutor quer ler um arquivo fora desta pasta', detalhe: rel(e.file_path) }
    }[t] || { titulo: `O tutor quer usar: ${t}`, detalhe: corta(JSON.stringify(e, null, 2)) }) };
    contar(); return id;
  }
  function responder(id, r) {
    const p = pedidos.get(id); if (!p || p.decisao || !p.cartao) return false;
    if (r === 'sempre' && p.cartao.sempre) sempre.add(p.ferramenta);
    p.decidir(r === 'nao' ? { behavior: 'deny', message: 'The learner declined this in the panel. Continue without it, or explain why it helps and ask.' } : { behavior: 'allow', updatedInput: p.entrada });
    if (r === 'sempre') for (const o of pedidos.values()) if (!o.decisao && sempre.has(o.ferramenta)) o.decidir({ behavior: 'allow', updatedInput: o.entrada });
    return true;
  }

  /* ----- HTTP: só este computador, só com a chave ----- */
  const pagina = () => {
    const le = n => fs.readFileSync(path.join(AQUI, n), 'utf8'), html = fs.readFileSync(path.join(RAIZ, 'painel.html'), 'utf8'), fim = html.lastIndexOf('</body>');
    return html.slice(0, fim).replace("default-src 'none';", "default-src 'none'; connect-src 'self';") + `<style>${le('aula.css')}</style>\n<script>${le('aula.js')}</script>\n` + html.slice(fim);
  };
  const igual = k => typeof k === 'string' && k.length === chave.length && crypto.timingSafeEqual(Buffer.from(k), Buffer.from(chave));
  const corpo = req => new Promise((ok, erro) => { let t = ''; req.setEncoding('utf8').on('data', d => { t += d; if (t.length > 2_000_000) { erro(new Error('grande')); req.destroy(); } }).on('end', () => { try { ok(JSON.parse(t || '{}')); } catch (e) { erro(e); } }).on('error', erro); });
  const srv = http.createServer(async (req, res) => {
    const porta = srv.address().port, donos = [`localhost:${porta}`, `127.0.0.1:${porta}`], origem = req.headers.origin;
    const manda = (cod, o, tipo = 'application/json; charset=utf-8') => { res.writeHead(cod, { 'content-type': tipo, 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'x-frame-options': 'DENY', 'referrer-policy': 'no-referrer', 'cross-origin-resource-policy': 'same-origin' }); res.end(typeof o === 'string' ? o : JSON.stringify(o)); };
    try {
      if (!donos.includes(req.headers.host) || (origem && !donos.some(d => origem === 'http://' + d))) return manda(403, { erro: 'origem' });
      const u = new URL(req.url, endereco), rota = `${req.method} ${u.pathname}`;
      if (rota === 'GET /') return manda(200, pagina(), 'text/html; charset=utf-8');
      if (!igual(req.headers['x-painel'])) return manda(401, { erro: 'chave' });
      usado = Date.now();
      if (rota === 'GET /api/vivo') return manda(200, { ok: true, ocupado: !!filho, versao: VERSAO });
      if (rota === 'GET /api/eventos') {
        res.writeHead(200, { 'content-type': 'application/x-ndjson; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' });
        olharArquivos(); olharConversa(); olharLivros(); verLeitor(); for (const o of [estante(), { tipo: 'arquivos', arquivos }, { tipo: 'conversa', conversa }, situacao()]) res.write(JSON.stringify(o) + '\n');
        ouvintes.add(res); req.on('close', () => { ouvintes.delete(res); usado = Date.now(); }); conferir(); return olharTerminal();
      }
      if (rota === 'GET /api/pedido') {
        const p = pedidos.get(u.searchParams.get('id')); if (!p) return manda(404, {});
        if (!p.decisao) await Promise.race([new Promise(r => p.avisa.push(r)), espera(20_000)]);
        if (p.decisao) pedidos.delete(u.searchParams.get('id')); return manda(200, { decisao: p.decisao });
      }
      if (req.method !== 'POST') return manda(404, {});
      if (rota === 'POST /api/livro') { const r = await receberLivro(req, u.searchParams.get('nome')); if (r.erro) res.setHeader('connection', 'close'); return manda(r.erro ? 400 : 200, r); }
      const c = await corpo(req);
      if (rota === 'POST /api/pedido') return manda(200, { id: pedir(c) });
      if (rota === 'POST /api/decidir') return manda(responder(c.id, c.resposta) ? 200 : 409, {});
      if (rota === 'POST /api/atalho') {
        if (c.acao === 'criar') try { await criarAtalho(RAIZ); } catch (e) { console.error(e); return manda(500, { erro: 'atalho' }); }
        guardar(ATALHO, { escolha: c.acao === 'criar' ? 'criado' : 'dispensado' }); contar(); return manda(200, {});
      }
      if (rota === 'POST /api/parar') { parar(); return manda(200, {}); }
      if (rota === 'POST /api/nova') { if (filho) return manda(409, { erro: 'ocupado' }); nova = Date.now(); sessao = null; conversa = []; marca = ''; aviso = ''; sempre.clear(); avisar({ tipo: 'conversa', conversa }); contar(); return manda(200, {}); }
      if (rota === 'POST /api/falar') {
        const t = String(c.texto || '').trim(); if (!t) return manda(400, { erro: 'vazio' });
        if (filho) return manda(409, { erro: 'ocupado' });
        olharConversa(); await olharTerminal();
        if (filho) return manda(409, { erro: 'ocupado' });
        if (terminal?.mesma && !c.separar) return manda(409, { erro: 'terminal' });
        falar(t, terminal?.mesma); return manda(200, {});
      }
      manda(404, {});
    } catch (e) { if (!res.headersSent) manda(500, { erro: 'interno' }); console.error(e); }
  });
  srv.requestTimeout = 0;
  let vigia = null;
  const pronto = () => {
    endereco = `http://localhost:${srv.address().port}`; const interno = `http://127.0.0.1:${srv.address().port}`;
    guardar(path.join(GUARDA, 'ponte.json'), { endereco: interno, chave });
    guardar(path.join(GUARDA, 'mcp.json'), { mcpServers: { painel: { command: process.execPath, args: [path.join(AQUI, 'permissao.mjs'), path.join(GUARDA, 'ponte.json')], ...(process.versions.electron ? { env: { ELECTRON_RUN_AS_NODE: '1' } } : {}) } } });
    olharArquivos(); olharConversa(); guardar(ESTADO, { endereco, chave, pid: process.pid, versao: VERSAO });
    // O WSL desliga quando nenhuma sessão está aberta. Esta dura só enquanto o painel estiver ligado.
    if (WSL && process.env.WSL_DISTRO_NAME) { vigia = spawn('/mnt/c/Windows/System32/wsl.exe', ['-d', process.env.WSL_DISTRO_NAME, '-e', 'tail', `--pid=${process.pid}`, '-f', '/dev/null'], { cwd: '/mnt/c', stdio: 'ignore', detached: true }).on('error', () => {}); vigia.unref(); }
  };
  srv.on('error', e => { if (e.code === 'EADDRINUSE') srv.listen(0, '127.0.0.1'); else throw e; });
  srv.on('listening', pronto); srv.listen(PORTA, '127.0.0.1');
  setInterval(() => { if (ouvintes.size) { olharArquivos(); olharConversa(); olharLivros(); } }, 700);
  setInterval(() => { if (ouvintes.size && !filho) falta ? conferir() : olharTerminal(); }, 3000);
  setInterval(() => { for (const r of ouvintes) r.write('\n'); if (!ouvintes.size && !filho && Date.now() - usado > OCIOSO) sair(); }, 20_000);
  const sair = () => { parar(); if (lerJson(ESTADO)?.pid === process.pid) fs.rmSync(ESTADO, { force: true }); process.exit(0); };
  process.on('SIGTERM', sair); process.on('SIGINT', sair);
}
