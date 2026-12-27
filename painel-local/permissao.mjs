// Ponte entre o pedido de permissão do Claude Code e o painel.
// O Claude Code chama a ferramenta "permitir"; ela repassa ao servidor local e espera a pessoa decidir.
import readline from 'node:readline';
import fs from 'node:fs';

const { endereco, chave } = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const enviar = o => process.stdout.write(JSON.stringify({ jsonrpc: '2.0', ...o }) + '\n');
const NEGADO = { behavior: 'deny', message: 'O painel não respondeu ao pedido de permissão.' };

async function perguntar(args) {
  try {
    const { id } = await (await fetch(endereco + '/api/pedido', { method: 'POST', headers: { 'x-painel': chave, 'content-type': 'application/json' }, body: JSON.stringify(args) })).json();
    for (;;) { // consulta curta e repetida: assim uma espera longa não estoura o tempo de nenhuma conexão
      const r = await fetch(`${endereco}/api/pedido?id=${id}`, { headers: { 'x-painel': chave } });
      if (!r.ok) return NEGADO;
      const { decisao } = await r.json();
      if (decisao) return decisao;
    }
  } catch { return NEGADO; }
}

readline.createInterface({ input: process.stdin }).on('line', async linha => {
  let m; try { m = JSON.parse(linha); } catch { return; }
  if (m.method === 'initialize') enviar({ id: m.id, result: { protocolVersion: m.params.protocolVersion, capabilities: { tools: {} }, serverInfo: { name: 'painel', version: '1' } } });
  else if (m.method === 'tools/list') enviar({ id: m.id, result: { tools: [{ name: 'permitir', description: 'Pergunta ao aluno, no painel, se uma ação pode ser feita.', inputSchema: { type: 'object', properties: { tool_name: { type: 'string' }, input: { type: 'object' }, tool_use_id: { type: 'string' } }, required: ['tool_name', 'input'] } }] } });
  else if (m.method === 'tools/call') enviar({ id: m.id, result: { content: [{ type: 'text', text: JSON.stringify(await perguntar(m.params.arguments)) }] } });
  else if (m.id !== undefined) enviar({ id: m.id, result: {} });
});
