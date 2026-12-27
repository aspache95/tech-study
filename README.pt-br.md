[English](README.md) · **Português**

# tech-study

Aprenda qualquer tecnologia com um professor de IA que ensina a partir da documentação oficial, te faz perguntas, te corrige, te aplica provas e vai subindo teu nível com o tempo.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/painel-escuro.webp">
  <img src=".github/painel.webp" alt="Painel do tech-study: a conversa com o professor de um lado e a trilha como uma escada em 3D do outro">
</picture>

## Começa aqui

1. **Instala o Claude Code e entra na tua conta.** No VS Code, é a [extensão Claude Code](https://marketplace.visualstudio.com/items?itemName=anthropic.claude-code). No terminal, segue o [guia de instalação](https://code.claude.com/docs/pt/quickstart). As aulas usam a tua própria conta, que precisa ter acesso ao Claude Code (o plano gratuito não tem).
2. **[Baixa o tech-study](https://github.com/aspache95/tech-study/archive/refs/heads/main.zip)**, extrai o ZIP e abre a pasta: no VS Code, **Arquivo** > **Abrir Pasta**; no terminal, entra na pasta e roda `claude`. Se perguntarem se você confia na pasta, confirma.
3. **Fala "oi" pro Claude.**

Daí pra frente o professor te guia. Ele explica como tudo funciona, pergunta se pode abrir o painel e, se faltar instalar alguma coisa, diz o que é e por que precisa antes de pedir a tua permissão. O painel abre no navegador, só no teu computador, e a aula continua lá.

**Nas próximas vezes**, usa o atalho que o painel oferece criar na Área de Trabalho, ou fala "abre o painel". Se preferir ficar na conversa do VS Code ou do terminal, também funciona: é o mesmo professor e o mesmo estudo.

<details>
<summary><b>Quer abrir sem passar pelo Claude, ou algo deu errado?</b></summary>

Dá dois cliques em `Abrir painel.cmd` (Windows) ou `Abrir painel.command` (Mac). No Linux, roda `sh abrir-painel.sh`.

O sistema costuma desconfiar de arquivos baixados da internet. Os arquivos de abrir são curtos e dá pra ler tudo num editor de texto antes.

- **Windows, "O Windows protegeu o computador":** clica em **Mais informações** e depois em **Executar assim mesmo**.
- **Windows, pede pra extrair a pasta:** você abriu de dentro do ZIP. Clica nele com o botão direito, escolhe **Extrair Tudo** e abre pela pasta extraída.
- **Mac, diz que não pode verificar o arquivo:** abre **Ajustes do Sistema** > **Privacidade e Segurança**, desce a página e clica em **Abrir Mesmo Assim**.
- **Falta o Node:** é o programa gratuito que faz o painel funcionar no teu computador. Pede pro professor instalar, ou baixa em [nodejs.org](https://nodejs.org/pt-br/download).
- **Abriu um monte de texto no navegador:** o arquivo foi aberto pelo navegador. Abre pela pasta, no Explorador de Arquivos.
- **Nada disso resolveu:** abre o Claude Code nesta pasta e conta o que aconteceu. O professor te ajuda.

</details>

## Teu painel

- **Aula:** a conversa com o professor, com a tua escada do lado.
- **Escada:** cada passo é um degrau, que ganha cor quando você aprende e desbota quando faz tempo que você não revisa.
- **Trilha:** todas as etapas. Clica num passo pra ver o que aconteceu nele, responder a pergunta do professor e rodar o código dela, se for JavaScript.
- **Treinar:** até cinco perguntas, com o que já te confundiu e o que está há mais tempo sem revisão.
- **Procurar:** acha qualquer palavra nos passos, erros, diário e fontes.
- **Livros:** teus PDFs. Também dá pra usar o clipe ao lado da mensagem ou arrastar o arquivo pra página.

O sol ou a lua, no topo, troca entre claro e escuro. Na primeira vez ele segue o teu computador.

**Bom saber:**

- **Painel e terminal são o mesmo estudo.** O que você faz em um aparece no outro. Só não dá pra falar pelos dois ao mesmo tempo na mesma conversa: o painel avisa. Pra passar pro terminal, clica em **Continuar no terminal** e cola o comando. Pro VS Code, abre o Claude lá e fala "continua de onde parei".
- **O professor grava sozinho só no teu caderno** (`profile.md`, `subjects/`, `practice/` e o gabarito das provas). Pra rodar comandos, abrir páginas ou mexer em outro arquivo, ele pede.
- **Só o teu computador acessa o painel.** Ele usa uma chave nova cada vez que liga e desliga sozinho uns 15 minutos depois de você fechar a página. A conversa passa pela tua conta do Claude, como no terminal.
- **Sem o Node dá pra ver, mas não conversar:** abre `painel.html` no Chrome ou no Edge e escolhe esta pasta.

## O que falar

| Você fala | O que acontece |
|---|---|
| "Quero aprender Docker" | Teste de nível curto e uma trilha montada pra você |
| "Continua de onde parei" | Retoma exatamente de onde você parou |
| "Me testa" | Prova curta, ou completa com um desafio que você faz sem IA |
| "Terminei a prova" | Um papo rápido sobre tua solução, depois a correção guiada com outras formas de resolver |
| "Revisa meus erros" | Perguntas rápidas sobre o que você errou antes |
| "Como isso funciona?" | Uma explicação curta das aulas, das fontes e das provas |
| "Abre o painel" | Abre a página visual com tua trilha no navegador |
| "Meu progresso" | Quanto você já concluiu de cada etapa da trilha e o que vem depois |
| "Meus exercícios" | A lista do que você já fez, com o resultado de cada um |
| "Quero refazer o exercício 3" | Começa do zero, guarda a tentativa anterior e compara as duas no final |
| "Vou parar por hoje" | Salva onde você está |

O progresso é salvo enquanto você estuda, então pode só fechar a janela.

## Como ele ensina

- Toda afirmação é conferida primeiro na **documentação oficial**. Ele te mostra a página e a seção exatas pra você mesmo ler. Depois livros, depois a comunidade.
- Ele te faz perguntas e te dá uma pista antes da resposta. Se o assunto é novo pra você, ele explica primeiro. Pergunta demais ou de menos? É só falar que ele ajusta. Se você estiver cansado, ele percebe também.
- Pra cada conceito: o problema que resolve, como funciona, as alternativas, quando não usar e como o pessoal usa hoje.
- A quantidade de prática muda com você: onde você trava, aparecem mais exercícios; onde você já domina, uma tarefa só pode adiantar vários passos.
- Se um exercício precisa de alguma biblioteca, ela é instalada só na pasta dele, então um assunto não atrapalha o outro.
- Um passo só conta como concluído quando você consegue aplicar sozinho.
- As provas são montadas e corrigidas por outro agente, que nunca viu tuas aulas, então medem o que você realmente sabe fazer. Teus erros mudam o jeito como as próximas aulas são dadas.

## Teus livros

Guarda os PDFs dos livros que você tem pela aba **Livros** do painel, ou coloca direto em `library/`. O professor lê e cita capítulo e página. Essa pasta é ignorada pelo git.

Pra ele conseguir ler PDFs, instala o `poppler`: `sudo apt update && sudo apt install poppler-utils` no Ubuntu ou WSL, `brew install poppler` no macOS.

## Guardar uma cópia no GitHub (opcional)

Em vez do ZIP, clica em **Use this template** > **Create a new repository** e deixa como **Private**: teu perfil e teu progresso ficam ali. Depois clona o repositório no teu computador.

## Atualizar

Quem já baixou não recebe as novidades sozinho. Se você tem uma prova pendente, termina antes. Depois:

1. Baixa o ZIP novo e extrai em **outra pasta**, sem mexer na antiga.
2. Copia da pasta antiga pra nova: `profile.md`, `subjects`, `practice` e `library`. São os teus estudos.
3. Abre o painel pela pasta nova e confere se tua trilha está lá. Só então apaga a antiga.

A conversa antiga não vai junto, mas o professor continua de onde você parou, porque isso fica nos teus estudos.

## Bom saber

- O gabarito das provas fica em `.exam-keys/` até a correção. Ele é ignorado pelo git, então existe só na tua máquina, e a prova só vale se você não espiar.
- Os agentes separados das provas precisam de suporte a subagentes, que o Claude Code tem. Onde não tiver, o professor avisa que a prova vira uma autoavaliação.
- A conversa no painel funciona só com o Claude Code. Outros agentes que leem markdown podem seguir o `AGENTS.md` pelo terminal, mas isso não foi testado.

## O que tem dentro

| Caminho | O que é |
|---|---|
| `.claude/skills/tech-tutor/` | O professor. Edita aqui pra mudar como ele ensina |
| `CLAUDE.md` | Onde ficam teus dados, e o formato deles |
| `Abrir painel.cmd`, `Abrir painel.command`, `abrir-painel.sh` | Abrem o painel no Windows, no Mac e no Linux |
| `painel.html`, `painel-local/` | O painel e o que liga ele ao professor |
| `profile.md` | Você. Criado na primeira conversa |
| `subjects/` | Um arquivo por assunto: nível, trilha, erros, fontes, diário |
| `practice/` | Exercícios e provas |
| `library/` | Teus livros |

Licença MIT.
