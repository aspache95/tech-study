#!/bin/sh
# Liga o painel e abre no navegador (Linux, macOS e WSL).
cd "$(dirname "$0")" || exit 1
[ -f painel-local/servidor.mjs ] || { echo "Faltam arquivos do painel nesta pasta. Baixe o tech-study de novo e extraia o ZIP inteiro."; exit 1; }
serve() { [ -x "$1" ] && "$1" -e 'process.exit(+process.versions.node.split(".")[0] < 20 ? 1 : 0)' 2>/dev/null; }
# Procura também onde o nvm, o Homebrew e outros instalam: um duplo clique nem sempre enxerga o que o terminal enxerga.
nvm=$(ls -d "${NVM_DIR:-$HOME/.nvm}"/versions/node/v*/bin/node 2>/dev/null | sort -V | tail -n 1)
for n in "$(command -v node)" "$nvm" "$HOME/.volta/bin/node" "$HOME/.local/bin/node" /opt/homebrew/bin/node /usr/local/bin/node; do
  if serve "$n"; then PATH="$(dirname "$n"):$PATH"; export PATH; exec "$n" painel-local/servidor.mjs; fi
done
# O VS Code traz um Node por dentro. Serve para quem não tem outro.
for n in $(ls -t "$HOME"/.vscode-server/bin/*/node "$HOME"/.vscode-server/cli/servers/*/server/node 2>/dev/null); do serve "$n" && exec "$n" painel-local/servidor.mjs; done
ELECTRON_RUN_AS_NODE=1; export ELECTRON_RUN_AS_NODE
for n in "/Applications/Visual Studio Code.app/Contents/MacOS/Electron" "/Applications/Visual Studio Code.app/Contents/MacOS/Code" "$HOME/Applications/Visual Studio Code.app/Contents/MacOS/Electron" "$HOME/Applications/Visual Studio Code.app/Contents/MacOS/Code" /usr/share/code/code; do
  serve "$n" && exec "$n" painel-local/servidor.mjs
done
unset ELECTRON_RUN_AS_NODE
echo
if command -v node >/dev/null 2>&1; then echo "O Node deste computador é antigo ($(node -v)). O painel precisa do 20 ou mais novo."
else echo "Falta instalar o Node, o programa gratuito que faz o painel funcionar."; fi
echo
if [ "$(uname)" = Darwin ]; then
  echo "1. Baixe o instalador para macOS em https://nodejs.org/pt-br/download"
  echo "2. Instale, clicando em continuar até o fim."
  echo "3. Abra o painel de novo."
  [ -t 0 ] && { echo; printf "Aperte Enter para abrir a página do Node. "; read -r _; open "https://nodejs.org/pt-br/download"; }
else
  echo "O jeito mais fácil: abra o Claude Code nesta pasta e escreva"
  echo "  instala o que o painel precisa"
  echo "Se preferir fazer sozinho: https://nodejs.org/pt-br/download"
fi
echo
exit 1
