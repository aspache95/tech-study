// O que muda de um computador para outro: achar o Claude Code, saber se está logado e criar o atalho.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';

const WIN = process.platform === 'win32', CASA = os.homedir();
export const WSL = process.platform === 'linux' && /microsoft/i.test(os.release());
export const SISTEMA = WIN ? 'win' : WSL ? 'wsl' : process.platform === 'darwin' ? 'mac' : 'linux';
const W32 = '/mnt/c/Windows/System32/';

/* ----- Claude Code ----- */
const noPath = () => (process.env.PATH || process.env.Path || '').split(path.delimiter).filter(d => path.isAbsolute(d) && !(WSL && d.startsWith('/mnt/'))); // no WSL, o do Windows não serve
const naPasta = d => {
  for (const f of WIN ? [path.join(d, 'claude.exe'), path.join(d, 'node_modules', '@anthropic-ai', 'claude-code', 'bin', 'claude.exe')] : [path.join(d, 'claude')])
    try { fs.accessSync(f, fs.constants.X_OK); if (fs.statSync(f).isFile()) return f; } catch {}
  return null;
};
// A extensão do VS Code traz o próprio Claude Code e usa o mesmo login. Pega a versão mais nova.
const daExtensao = () => {
  const l = ['.vscode', '.vscode-server', '.vscode-insiders', '.vscode-server-insiders', '.cursor', '.cursor-server'].flatMap(d => { const p = path.join(CASA, d, 'extensions'); try { return fs.readdirSync(p).filter(n => n.startsWith('anthropic.claude-code-')).map(n => path.join(p, n, 'resources', 'native-binary')); } catch { return []; } });
  const v = f => (f.match(/claude-code-(\d+)\.(\d+)\.(\d+)/) || []).slice(1).reduce((a, n) => a * 1e5 + +n, 0);
  return l.sort((a, b) => v(b) - v(a)).map(naPasta).find(Boolean) || null;
};
export const eExtensao = f => !!f && f.includes(path.join('resources', 'native-binary'));
export function acharClaude() { // procura também onde o instalador põe: quem acabou de instalar não precisa reabrir nada
  const extras = WIN ? [path.join(CASA, '.local', 'bin'), process.env.APPDATA && path.join(process.env.APPDATA, 'npm'), process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Microsoft', 'WinGet', 'Links')]
    : [path.join(CASA, '.local', 'bin'), path.join(CASA, '.claude', 'local'), '/opt/homebrew/bin', '/usr/local/bin'];
  for (const d of [...noPath(), ...extras.filter(Boolean)]) { const f = naPasta(d); if (f) return f; }
  return daExtensao();
}
export const comandoEntrar = f => eExtensao(f) ? 'extensao' : !f || noPath().some(d => naPasta(d) === f) ? 'claude auth login' : `${WIN ? '& ' : ''}"${f}" auth login`;
export const verLogin = (f, env) => new Promise(ok => execFile(f, ['auth', 'status'], { env, timeout: 15_000, windowsHide: true }, (e, saida) => {
  try { ok(JSON.parse(saida).loggedIn !== false); } catch { ok(true); } // versão que não sabe responder: a primeira mensagem dirá
}));

/* ----- Atalho: só quando a pessoa pede ----- */
const aspas = t => `'${t.replace(/['\u2018-\u201b]/g, '$&$&')}'`;
const livre = (pasta, fim, texto) => { for (let i = 1; ; i++) { const f = path.join(pasta, `Tech Study${i > 1 ? ` ${i}` : ''}${fim}`); if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') === texto) return f; } };
function powershell(script) {
  const args = ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-EncodedCommand', Buffer.from(script, 'utf16le').toString('base64')];
  const roda = (cmd, env) => new Promise((ok, erro) => execFile(cmd, args, { env, cwd: WSL ? '/mnt/c' : undefined, timeout: 30_000, windowsHide: true }, (e, s) => e ? erro(e) : ok(s.trim())));
  if (!WSL) return roda(path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe'), process.env);
  // a ligação do WSL com o Windows é por sessão; se a que abriu o painel já fechou, usa outra
  const portas = [process.env.WSL_INTEROP]; try { portas.push(...fs.readdirSync('/run/WSL').filter(n => n.endsWith('_interop')).map(n => '/run/WSL/' + n)); } catch {}
  return [...new Set(portas)].filter(p => p && fs.existsSync(p)).reduce((antes, p) => antes.catch(() => roda(W32 + 'WindowsPowerShell/v1.0/powershell.exe', { ...process.env, WSL_INTEROP: p })), Promise.reject(new Error('sem ligação com o Windows')));
}
export async function criarAtalho(raiz) {
  const area = process.env.PAINEL_AREA; // só para testes
  if (WIN || WSL) {
    const icone = fs.readFileSync(path.join(raiz, 'painel-local', 'icone.ico')).toString('base64');
    const [alvo, args] = WIN ? [aspas(path.join(raiz, 'Abrir painel.cmd')), "''"] : ["(Join-Path $env:SystemRoot 'System32\\wsl.exe')", aspas(`-d "${process.env.WSL_DISTRO_NAME}" --cd "${raiz}" -e sh ./abrir-painel.sh`)];
    return powershell(`$ErrorActionPreference='Stop'; $ProgressPreference='SilentlyContinue'
$area=${area ? aspas(area) : "[Environment]::GetFolderPath('Desktop')"}; $alvo=${alvo}; $arg=${args}
$guarda=Join-Path $env:LOCALAPPDATA 'tech-study'; New-Item -ItemType Directory -Force $guarda | Out-Null; $ico=Join-Path $guarda 'icone.ico'; [IO.File]::WriteAllBytes($ico,[Convert]::FromBase64String('${icone}'))
$w=New-Object -ComObject WScript.Shell
for($i=1;;$i++){ $f=Join-Path $area ('Tech Study'+$(if($i -gt 1){" $i"})+'.lnk'); if(-not (Test-Path -LiteralPath $f)){break}; $v=$w.CreateShortcut($f); if($v.TargetPath -eq $alvo -and $v.Arguments -eq $arg){break} }
$s=$w.CreateShortcut($f); $s.TargetPath=$alvo; $s.Arguments=$arg; $s.IconLocation="$ico,0"; $s.WindowStyle=7; $s.Description='Abre o painel do Tech Study'; $s.Save()`);
  }
  const sh = path.join(raiz, 'abrir-painel.sh');
  if (SISTEMA === 'mac') { const t = `#!/bin/sh\nexec sh '${sh.replace(/'/g, `'\\''`)}'\n`, f = livre(area || path.join(CASA, 'Desktop'), '.command', t); fs.writeFileSync(f, t, { mode: 0o755 }); return; }
  const pasta = area || path.join(process.env.XDG_DATA_HOME || path.join(CASA, '.local', 'share'), 'applications'); fs.mkdirSync(pasta, { recursive: true });
  const t = `[Desktop Entry]\nType=Application\nName=Tech Study\nComment=Abre o painel do Tech Study\nExec=sh "${sh.replace(/["`$\\]/g, '\\\\$&').replace(/%/g, '%%')}"\nIcon=accessories-dictionary\nTerminal=false\nCategories=Education;\n`;
  fs.writeFileSync(livre(pasta, '.desktop', t), t, { mode: 0o755 });
}
