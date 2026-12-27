'use strict';
/* Versão local do painel: conversa com o tutor pelo servidor em painel-local/servidor.mjs. */
{
  const KEY = 'painel-chave', hash = new URLSearchParams(location.hash.slice(1)), given = hash.get('chave');
  let here = hash.has('aqui');
  let key = given; try { if (given) sessionStorage.setItem(KEY, given); else key = sessionStorage.getItem(KEY); } catch {}
  if (given) history.replaceState(null, '', location.pathname);

  let talk = [], state = { ocupado: false, pedidos: [] }, up = false, text = drafts.__aula || '', stick = true, blocked = '', first = true, lastFiles = null, sending = false;
  const call = (route, body) => fetch('/api/' + route, { method: 'POST', headers: { 'x-painel': key, 'content-type': 'application/json' }, body: JSON.stringify(body || {}) });

  /* ----- Markdown das falas, sempre montado como texto: nada vira HTML ----- */
  function inline(t) {
    return t.split(/(`[^`]+`|\*\*[^*]+(?:\*(?!\*)[^*]+)*\*\*|\[[^\]]+\]\(https?:\/\/(?:[^\s()]|\([^\s()]*\))+\)|https?:\/\/[^\s)<>]+|(?<![\w*])\*[^*\s][^*]*\*(?![\w*]))/).filter(Boolean).map(x => {
      let m;
      if (/^`.+`$/.test(x)) return h('code', null, x.slice(1, -1));
      if (/^\*\*[\s\S]+\*\*$/.test(x)) return h('b', null, ...inline(x.slice(2, -2)));
      if ((m = x.match(/^\[([^\]]+)\]\((https?:[\s\S]+)\)$/))) return h('a', { href: m[2], target: '_blank', rel: 'noopener noreferrer', title: m[2] }, ...inline(m[1]));
      if (/^https?:/.test(x)) { const end = (x.match(/[.,;:!?"']+$/) || [''])[0], url = end ? x.slice(0, -end.length) : x; return [h('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, url), end]; }
      if (/^\*[^*]+\*$/.test(x)) return h('em', null, x.slice(1, -1));
      return x;
    }).flat();
  }
  function markdown(src) {
    const L = src.replace(/\r/g, '').split('\n'), out = []; let i = 0;
    const item = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/, stop = l => !l.trim() || /^\s*```/.test(l) || /^#{1,6}\s/.test(l) || item.test(l) || /^\s*>/.test(l);
    const list = depth => {
      const m = L[i].match(item), num = /\d/.test(m[2]), el = h(num ? 'ol' : 'ul', num && parseInt(m[2]) !== 1 ? { start: parseInt(m[2]) } : null);
      while (i < L.length) {
        const x = L[i].match(item);
        if (!x) { if (!L[i].trim() && L[i + 1] && (item.test(L[i + 1]) && L[i + 1].match(item)[1].length >= depth)) { i++; continue; } if (L[i].trim() && /^\s{2,}/.test(L[i]) && el.lastChild && !/^\s*```/.test(L[i])) { el.lastChild.append(' ', ...inline(L[i].trim())); i++; continue; } break; }
        if (x[1].length < depth || (x[1].length === depth && /\d/.test(x[2]) !== num)) break;
        if (x[1].length > depth && el.lastChild) { el.lastChild.append(list(x[1].length)); continue; }
        el.append(h('li', null, ...inline(x[3]))); i++;
      }
      return el;
    };
    while (i < L.length) {
      const l = L[i];
      if (!l.trim()) { i++; continue; }
      if (/^\s*```/.test(l)) { const code = [], pad = l.match(/^\s*/)[0].length; i++; while (i < L.length && !/^\s*```\s*$/.test(L[i])) code.push(L[i++].slice(0, pad).trim() ? L[i - 1] : L[i - 1].slice(pad)); i++; out.push(h('pre', { tabindex: 0 }, code.join('\n'))); continue; }
      if (/^#{1,6}\s/.test(l)) { out.push(h('h3', null, ...inline(l.replace(/^#+\s+/, '')))); i++; continue; }
      if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(l)) { out.push(h('hr')); i++; continue; }
      if (/^\s*>/.test(l)) { const q = []; while (i < L.length && /^\s*>/.test(L[i])) q.push(L[i++].replace(/^\s*>\s?/, '')); out.push(h('blockquote', { class: 'md' }, ...markdown(q.join('\n')))); continue; }
      if (/\|/.test(l) && /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/.test(L[i + 1] || '') && /\|/.test(L[i + 1])) {
        const row = r => r.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map(c => c.trim().replace(/\\\|/g, '|')), head = row(l), body = []; i += 2; while (i < L.length && /\|/.test(L[i])) body.push(row(L[i++]));
        out.push(h('div', { class: 'wide' }, h('table', null, h('thead', null, h('tr', null, head.map(c => h('th', null, ...inline(c))))), h('tbody', null, body.map(r => h('tr', null, r.map(c => h('td', null, ...inline(c))))))))); continue;
      }
      if (item.test(l)) { out.push(list(l.match(item)[1].length)); continue; }
      const p = [l]; i++; while (i < L.length && !stop(L[i])) p.push(L[i++]);
      out.push(h('p', null, ...p.flatMap((x, k) => k ? [h('br'), ...inline(x)] : inline(x))));
    }
    return out;
  }

  /* ----- A tela ----- */
  const flow = h('div', { class: 'flow', tabindex: 0, role: 'log', 'aria-label': 'Conversa com o tutor' });
  const pen = h('textarea', { id: 'fala', rows: 1, 'aria-label': 'Sua mensagem para o tutor', placeholder: 'Escreva para o tutor' }), send = h('button', { class: 'go' }, 'Enviar');
  const clip_ = on(h('button', { class: 'clip', 'aria-label': 'Guardar um livro em PDF', title: 'Guardar um livro em PDF' }, icon('clip')), () => file.click()), file = h('input', { type: 'file', accept: '.pdf,application/pdf', multiple: '', hidden: '' });
  const status = h('p', { role: 'status' }), links = h('div', { class: 'acts' }), fall = on(h('button', { class: 'fall', hidden: '' }, 'Ver o mais recente'), () => { stick = true; down(); });
  const grow = () => { pen.style.height = 'auto'; pen.style.height = pen.scrollHeight + 'px'; };
  const down = () => { if (stick) flow.scrollTop = flow.scrollHeight; fall.hidden = stick; };
  flow.onscroll = () => { stick = flow.scrollHeight - flow.scrollTop - flow.clientHeight < 60; fall.hidden = stick; };
  pen.oninput = () => { text = pen.value; keep('__aula', text); grow(); buttons(); };
  pen.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); if (!state.ocupado) submit(); } };
  send.onclick = () => state.ocupado ? call('parar') : submit();
  const submit = () => { const t = pen.value.trim(); if (t) speak(t); else pen.focus(); };
  async function speak(t, separate) {
    if (sending) return false; sending = true; blocked = ''; stick = true; buttons();
    let r, d = {}; try { r = await call('falar', { texto: t, separar: !!separate }); d = await r.json(); } catch {}
    sending = false;
    if (r && r.ok) { if (pen.value.trim() === t) { pen.value = text = ''; keep('__aula', ''); grow(); } }
    else if (d.erro === 'terminal' && here) { here = false; return speak(t, true); } // o tutor acabou de abrir o painel: segue daqui sem perguntar
    else if (d.erro === 'terminal') blocked = t;
    else { if (!pen.value.trim()) { pen.value = text = t; keep('__aula', t); grow(); } note(d.erro === 'ocupado' ? 'O tutor ainda está respondendo. Sua mensagem ficou no campo.' : 'Não consegui enviar. O painel perdeu a ligação com o computador.'); }
    render(); return !!(r && r.ok);
  }
  function note(t) { $('toast').textContent = t; clearTimeout(toastTimer); toastTimer = setTimeout(() => { $('toast').textContent = ''; }, 6000); }

  const bubble = (m, last) => m.de === 'aluno' ? h('div', { class: 'msg aluno' }, h('span', { class: 'sr' }, 'Você: '), m.texto)
    : h('div', { class: 'msg tutor md' + (m.antes && m.texto.length < 200 && !last ? ' aside' : '') }, h('span', { class: 'sr' }, 'Tutor: '), ...markdown(m.texto));
  let shown = [], nodes = [], live = [];
  function render() {
    const v = state.vez, want = [...talk]; if (v) want.push({ de: 'aluno', texto: v.aluno });
    const sig = want.map((m, i) => m.de + m.antes + (i === want.length - 1) + m.texto); // só recria o que mudou: não perde seleção nem rolagem
    let k = 0; while (k < sig.length && sig[k] === shown[k]) k++;
    nodes.slice(k).forEach(n => n.remove()); nodes = nodes.slice(0, k); live.forEach(n => n.remove()); live = [];
    flow.querySelectorAll(':scope > .tail').forEach(n => n.remove());
    for (let i = k; i < want.length; i++) nodes.push(bubble(want[i], i === want.length - 1)); shown = sig; flow.append(...nodes.slice(k));
    const tail = (...x) => { for (const n of x) { n.classList.add('tail'); flow.append(n); } };
    if (state.falta && !v) tail(setup());
    if (!want.length && up && !state.falta) tail(h('div', { class: 'msg tutor md' }, h('p', null, subject() ? 'Que bom te ver de novo. Quer continuar de onde parou?' : 'Oi! Me conta o que você quer aprender, ou só diga oi que eu explico como funciona.'), h('div', { class: 'acts' }, (subject() ? ['Continuar de onde parei', 'Meu progresso'] : ['Oi', 'Ainda não sei o que aprender']).map(t => plain(t, () => speak(t))))));
    if (v) { live = v.falas.map(t => h('div', { class: 'msg tutor md' }, ...markdown(t))); flow.append(...live); }
    for (const p of state.pedidos || []) {
      const say = r => () => { box.querySelectorAll('button').forEach(b => { b.disabled = true; }); call('decidir', { id: p.id, resposta: r }); };
      const box = h('div', { class: 'allow', role: 'group', 'aria-label': 'Pedido de permissão' }, h('h3', null, p.titulo), p.porque && h('p', null, p.porque), h('pre', null, p.detalhe), h('div', { class: 'acts' }, go('Permitir', say('sim')), p.sempre && plain(`Permitir todas as ${p.sempre} nesta aula`, say('sempre')), plain('Não permitir', say('nao')))); tail(box);
    }
    if (v && !(state.pedidos || []).length && (v.fazendo || !v.falas.length)) tail(h('p', { class: 'busy' }, h('i', { 'aria-hidden': 'true' }), h('span', null, `${v.fazendo || 'Pensando'}…`)));
    if (fresh.length) tail(h('div', { class: 'tell good', role: 'status' }, h('b', null, fresh.length > 1 ? `${fresh.length} livros guardados` : `“${bare(fresh[0])}” está guardado`), h('div', { class: 'acts' }, !state.ocupado && plain(fresh.length > 1 ? 'Contar ao tutor' : 'Usar nas aulas', () => useBooks(fresh)), plain('Agora não', () => { fresh = []; render(); }))));
    if (state.aviso && !state.falta) tail(h('p', { class: 'tell', role: 'alert' }, state.aviso));
    if (blocked) tail(h('div', { class: 'tell', role: 'alert' }, h('b', null, 'Esta conversa também está aberta fora do painel'), h('p', null, 'Ela está no terminal ou no VS Code. Para não misturar, feche lá e envie de novo. Ou continue por aqui numa cópia: a de lá fica como está.'), h('div', { class: 'acts' }, go('Já fechei, enviar', () => speak(blocked)), plain('Continuar por aqui', () => speak(blocked, true)))));
    if (state.atalho && up && !v && !(state.pedidos || []).length && !blocked) tail(h('div', { class: 'tell good' }, h('b', null, SHORT[0]), h('p', null, SHORT[1]), h('div', { class: 'acts' }, plain('Criar atalho', e => shortcut('criar', e.target)), plain('Agora não', () => shortcut('dispensar')))));
    buttons(); down();
  }
  /* Primeira vez: atalho e o que falta instalar */
  const SHORT = ['Quer um atalho para abrir mais fácil?', 'Ele fica na sua Área de Trabalho e abre o painel com dois cliques.'];
  async function shortcut(acao, b) {
    if (b) { b.disabled = true; b.textContent = 'Criando…'; } let r; try { r = await call('atalho', { acao }); } catch {}
    if (acao === 'criar') note(r && r.ok ? (state.sistema === 'linux' ? 'Pronto. Procure “Tech Study” no menu de aplicativos.' : 'Pronto. O atalho “Tech Study” está na Área de Trabalho.') : 'Não consegui criar o atalho. Você pode continuar abrindo pela pasta.');
    if (!r || !r.ok) render();
  }
  const WHERE = { win: 'Aperte a tecla Windows, escreva powershell e aperte Enter.', mac: 'Aperte Command + Espaço, escreva Terminal e aperte Enter.', wsl: 'Abra o terminal do Ubuntu, ou o Linux que você usa no Windows.', linux: 'Abra o terminal.' };
  function setup() {
    const wait = h('p', { class: 'wait' }, h('i', { 'aria-hidden': 'true' }), 'Esta tela continua sozinha quando estiver pronto.');
    if (state.falta === 'login' && state.entrar === 'extensao') return h('div', { class: 'tell setup', role: 'status' }, h('b', null, 'Falta entrar na sua conta do Claude'), h('p', null, 'As aulas usam a sua própria conta, que precisa ter acesso ao Claude Code (o plano gratuito não tem).'),
      h('ol', null, h('li', null, 'No VS Code, abra o Claude pelo ícone laranja, no alto do editor.'), h('li', null, 'Clique em entrar e autorize no navegador.')), wait);
    const first = state.falta === 'claude', cmd = first ? (state.sistema === 'win' ? 'irm https://claude.ai/install.ps1 | iex' : 'curl -fsSL https://claude.ai/install.sh | bash') : state.entrar || 'claude auth login';
    const get = async () => { try { await navigator.clipboard.writeText(cmd); note('Comando copiado. Agora cole no terminal e aperte Enter.'); } catch { note('Selecione o comando e copie.'); } };
    return h('div', { class: 'tell setup', role: 'status' }, h('b', null, first ? 'Falta instalar o Claude Code' : 'Falta entrar na sua conta do Claude'),
      h('p', null, first ? 'É o programa que faz o tutor responder. Se você usa o VS Code, basta instalar a extensão Claude Code. Se não usa:' : 'O Claude Code já está instalado. As aulas usam a sua própria conta, que precisa ter acesso a ele (o plano gratuito não tem).'),
      h('ol', null, h('li', null, WHERE[state.sistema] || WHERE.linux), h('li', null, 'Copie este comando, cole lá e aperte Enter:', h('pre', null, cmd), on(h('button', { class: 'go' }, 'Copiar comando'), get)), h('li', null, first ? 'Espere terminar. Pode levar alguns minutos sem mostrar nada.' : 'O navegador abre para você entrar e autorizar.')),
      wait);
  }
  function buttons() {
    send.textContent = state.ocupado ? 'Parar' : 'Enviar'; send.classList.toggle('white', state.ocupado); send.disabled = !up || sending || !!(state.falta && !state.ocupado);
    const t = state.terminal; status.textContent = !up ? 'Sem ligação com o computador. Tentando de novo…' : t && t.mesma ? (t.ocupado ? 'O tutor está respondendo fora do painel.' : 'Esta conversa também está aberta no terminal ou no VS Code.') : t ? 'Há outra conversa aberta nesta pasta, fora do painel.' : 'Enter envia. Shift + Enter pula linha.';
    links.replaceChildren(...[state.sessao && !state.ocupado && !(t && t.mesma) && (state.extensao ? plain('Continuar no VS Code', () => note('No VS Code, abra o Claude nesta pasta e escreva: continua de onde parei.')) : plain('Continuar no terminal', () => clip(`${state.raiz && !/['‘-‛]/.test(state.raiz) ? `cd '${state.raiz}'; ` : ''}claude --resume ${state.sessao}`))), talk.length && !state.ocupado && plain('Nova conversa', () => { blocked = ''; call('nova'); pen.focus(); })].filter(Boolean));
  }
  async function clip(t) { try { await navigator.clipboard.writeText(t); note(state.sistema === 'win' ? 'Comando copiado. Abra o PowerShell e cole.' : 'Comando copiado. Abra o terminal e cole.'); } catch { note(`No terminal, nesta pasta, rode: ${t}`); } }

  const pane = h('section', { class: 'talk', 'aria-label': 'Aula' }, h('h1', { class: 'sr', tabindex: -1 }, 'Aula'), flow, fall, h('div', null, h('div', { class: 'pen' }, clip_, pen, send), h('div', { class: 'under' }, status, links)));
  const scene = (s, same) => s && allSteps(s).length ? stairsBox(s, today, same) : firstBox(s ? 1 : 0);
  local = {
    view(s) { pen.value = text; const st = scene(s); setTimeout(() => { if (view !== 'class') return; grow(); render(); if (!first) pen.focus({ preventScroll: true }); first = false; }); return [h('div', { class: 'lesson' + (st ? '' : ' alone') }, pane, st)]; },
    async send(t) { if (state.ocupado) return note('O tutor ainda está respondendo. Espere ele terminar e envie de novo.'); if (view !== 'class') openView('class'); await speak(t); }
  };

  /* ----- Livros em PDF ----- */
  let shelf = { livros: [], lePdf: true }, fresh = [], loading = null; // loading: { nome, parte }
  const bare = n => n.replace(/\.pdf$/i, ''), size = b => b >= 1048576 ? `${(b / 1048576).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} MB` : `${Math.max(1, Math.round(b / 1024))} KB`;
  const WHY = { tipo: 'não é um PDF de verdade', grande: 'passa de 500 MB', interrompido: 'não chegou inteiro' };
  function useBooks(names) { if (state.ocupado) return note('O tutor ainda está respondendo. Espere ele terminar.'); fresh = []; local.send(names.length > 1 ? `Guardei estes livros na library: ${names.map(n => `"${n}"`).join(', ')}. Use como fonte quando ajudar.` : `Guardei o livro "${names[0]}" na library. Use como fonte quando ajudar.`); }
  const upload = f => new Promise(done => {
    const x = new XMLHttpRequest(); x.open('POST', '/api/livro?nome=' + encodeURIComponent(f.name)); x.setRequestHeader('x-painel', key); x.setRequestHeader('content-type', 'application/pdf');
    x.upload.onprogress = e => { loading = { nome: f.name, parte: e.loaded / e.total }; progress(); };
    x.onloadend = () => { let r = {}; try { r = JSON.parse(x.responseText); } catch {} done(r.nome ? r : { erro: r.erro || 'interrompido' }); }; x.send(f);
  });
  async function addBooks(list) {
    if (loading) return note('Espere o livro atual terminar de ser guardado.');
    const bad = [], got = []; for (const f of list) {
      if (!/\.pdf$/i.test(f.name)) { bad.push(`“${f.name}” ${WHY.tipo}`); continue; } if (f.size > 500 * 1048576) { bad.push(`“${f.name}” ${WHY.grande}`); continue; }
      loading = { nome: f.name, parte: 0 }; progress(); const r = await upload(f); r.nome ? got.push(r.nome) : bad.push(`“${f.name}” ${WHY[r.erro] || WHY.interrompido}`);
    }
    loading = null; progress(); if (got.length) fresh = got; if (bad.length) note(`Não guardei: ${bad.join('; ')}.`); else if (got.length && view !== 'class') note(got.length > 1 ? `${got.length} livros guardados.` : 'Livro guardado.');
    if (view === 'class') render();
  }
  function progress() { $('toast').textContent = loading ? `Guardando “${bare(loading.nome)}”: ${Math.round(loading.parte * 100)}%` : ''; }
  file.onchange = () => { const l = [...file.files]; file.value = ''; if (l.length) addBooks(l); }; document.body.append(file);
  const veil = h('div', { class: 'veil', hidden: '' }, h('div', null, obj('books'), h('p', null, 'Solte o PDF para guardar nos seus livros'))); document.body.append(veil);
  const hasFile = e => e.dataTransfer && [...e.dataTransfer.types].includes('Files'); let away;
  addEventListener('dragover', e => { if (!hasFile(e)) return; e.preventDefault(); clearTimeout(away); if (up) veil.hidden = false; away = setTimeout(() => { veil.hidden = true; }, 250); });
  addEventListener('drop', e => { if (!hasFile(e)) return; e.preventDefault(); clearTimeout(away); veil.hidden = true; if (up) addBooks([...e.dataTransfer.files]); });
  local.books = () => {
    const l = shelf.livros, add = () => go('Escolher PDF', () => file.click());
    return [h('div', { class: 'head' }, h('div', null, title('Seus livros'), h('p', null, 'O tutor confere primeiro a documentação oficial e usa seus livros para aprofundar, citando capítulo e página.')), l.length ? add() : ''),
      !shelf.lePdf && h('div', { class: 'tell', style: 'margin-bottom:1.4rem' }, h('b', null, 'Falta um programa para o tutor ler PDF'), h('p', null, 'Ele se chama poppler e é gratuito. No Ubuntu ou WSL, rode este comando no terminal. No macOS, use brew install poppler.'), h('pre', null, 'sudo apt update && sudo apt install poppler-utils')),
      l.length ? h('ul', { class: 'shelf' }, l.map(b => h('li', { class: 'card' }, h('div', null, h('h2', null, bare(b.nome)), h('p', { class: 'mute' }, `${size(b.tamanho)}, guardado em ${new Date(b.quando).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' })}`)), plain('Estudar com este livro', () => local.send(`Quero estudar usando o livro "${b.nome}", que está na library.`)))))
        : h('section', { class: 'card nobook' }, obj('books'), h('h2', null, 'Arraste um PDF para cá'), h('p', null, 'Ou escolha no computador. Até 500 MB por arquivo.'), add()),
      h('p', { class: 'mute', style: 'margin-top:1.4rem' }, 'Os arquivos ficam na pasta library, no seu computador, e não vão para o git. Quando o tutor lê um trecho, ele passa pela sua conta do Claude, como o resto da conversa.')];
  };

  /* ----- O que chega do servidor ----- */
  function files(f) {
    const old = lastFiles; lastFiles = f; study = parseStudy(f); profile = f['profile.md'] || '';
    const moved = old && study.find(s => f['subjects/' + s.file] !== old['subjects/' + s.file]); // o tutor mexeu num assunto: a escada vai para ele
    if ((view === 'class' && moved) || !study.some(s => s.slug === chosen)) chosen = (moved || study.slice().sort((a, b) => (b.where['last session'] || '').localeCompare(a.where['last session'] || ''))[0] || { slug: '' }).slug;
    $('start').hidden = true; $('panel').hidden = false; study.forEach(warm); $('foot').hidden = true;
    if (!old) { document.body.classList.remove('calm'); return openView('class', true); }
    if (view !== 'class') { const typing = document.activeElement && /TEXTAREA|INPUT/.test(document.activeElement.tagName); if (typing) return; const y = scrollY; draw(true); scrollTo(0, y); return; }
    const box = $('content').querySelector('.lesson'), was = box.querySelector('.scene'), s = subject(), sameSubject = was && box.dataset.of === (s && s.slug), next = scene(s, sameSubject); box.dataset.of = s ? s.slug : '';
    if (was) was.remove(); if (next) box.append(next); box.classList.toggle('alone', !next); subjectBar(s);
  }
  const wire = {
    livros: d => { shelf = d; if (view === 'books' && !$('panel').hidden) openView('books', true); },
    arquivos: d => { if ('subjects/' in d.arquivos) { files(d.arquivos); const b = $('content').querySelector('.lesson'); if (b && subject()) b.dataset.of = subject().slug; } },
    conversa: d => { talk = d.conversa; if (!state.ocupado) render(); },
    situacao: d => { const done = state.ocupado && !d.ocupado; state = d; if (done && document.hidden) document.title = '● O tutor respondeu'; render(); },
    fazendo: d => { if (state.vez) { state.vez.fazendo = d.texto; render(); } },
    fala: d => { const v = state.vez; if (!v) return; v.falas[d.n] = (v.falas[d.n] || '') + d.mais; paint(); },
    devolver: d => { if (!pen.value.trim()) { pen.value = text = d.texto; keep('__aula', text); grow(); } }
  };
  let due = 0; const paint = () => { if (due) return; due = setTimeout(() => { due = 0; const v = state.vez; if (!v) return; const i = v.falas.length - 1; if (!live[i] || live.length !== v.falas.length || flow.querySelector('.busy')) return render(); live[i].replaceChildren(...markdown(v.falas[i])); down(); }, 50); };
  const name = document.title; document.addEventListener('visibilitychange', () => { if (!document.hidden) document.title = name; });
  function gate(t, p) { $('panel').hidden = true; document.querySelector('.gate')?.remove(); document.body.append(h('main', { class: 'gate' }, h('h1', null, t), h('p', null, p))); }

  (async () => {
    if (!key) return gate('Abra o painel pelo atalho', 'Por segurança, esta página só funciona quando é aberta pelo atalho da pasta ou pelo tutor. Peça “abre o painel” ou use o arquivo de abrir.');
    for (let fails = 0; ; fails++) {
      try {
        const r = await fetch('/api/eventos', { headers: { 'x-painel': key } });
        if (r.status === 401) { up = false; return gate('Este painel foi reaberto', 'Esta aba ficou antiga. Use a aba nova ou abra o painel de novo pelo atalho.'); }
        const rd = r.body.pipeThrough(new TextDecoderStream()).getReader(); let rest = ''; up = true; fails = 0;
        for (;;) { const { value, done } = await rd.read(); if (done) break; const l = (rest + value).split('\n'); rest = l.pop(); for (const x of l) if (x) { const d = JSON.parse(x); if (wire[d.tipo]) wire[d.tipo](d); } }
      } catch (e) { if (!(e instanceof TypeError)) console.error(e); }
      up = false; buttons(); if (fails > 6) status.textContent = 'O painel foi desligado. Abra de novo pelo atalho da pasta.';
      await new Promise(r => setTimeout(r, Math.min(1000 * (fails + 1), 5000)));
    }
  })();
}
