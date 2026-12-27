[English](README.md) · **Português**

# tech-study

Aprenda qualquer tecnologia com um professor de IA que ensina a partir da documentação oficial, te faz perguntas, te corrige, te aplica provas e vai subindo teu nível com o tempo.

## O que você precisa

- [Claude Code](https://code.claude.com) (terminal, VS Code ou app desktop). Outros agentes que leem markdown podem seguir o `AGENTS.md`.
- Git é opcional. Sem ele, baixa este repositório como ZIP e abre a pasta.
- Pra ler PDFs (teus livros e algumas referências oficiais), instala o `poppler`: `sudo apt update && sudo apt install poppler-utils` no Ubuntu ou WSL, `brew install poppler` no macOS.

## Começa aqui

1. Clica em **Use this template** > **Create a new repository** e deixa como **Private**: teu perfil e teu progresso ficam aqui. (Ou baixa o ZIP.)
2. Abre a pasta no Claude Code. Pra conferir se o professor está lá, digita `/` e procura `tech-tutor`.
3. Fala o que você quer aprender.

Só isso. O professor faz algumas perguntas rápidas, mede teu nível rapidinho, monta tua trilha e já começa a primeira aula, no idioma que você escolher. O Claude Code pode pedir permissão antes de criar arquivos ou rodar comandos: é normal, é só permitir. As mudanças nos arquivos também aparecem na tela enquanto o professor salva teu progresso: pode ignorar e ler a mensagem no final.

## Teu painel

Junto com o professor vem um painel visual: `painel.html`. Ele lê os arquivos do teu estudo e mostra tudo numa tela só.

![Painel do tech-study: a trilha como uma escada em 3D, com a pergunta do professor ao lado](.github/painel.webp)

1. Dá dois cliques em `painel.html`, ou pede pro professor: "abre o painel". Usa o Chrome ou o Edge.
2. Clica em **Escolher a pasta** e escolhe a pasta principal do repositório.

Se você ainda não estudou nada, ele começa perguntando o que você quer aprender. Depois:

- **Escada:** cada passo da trilha é um degrau, que ganha cor quando você aprende e desbota quando faz tempo que você não revisa.
- **Trilha:** todas as etapas. Clica num passo pra ver o que aconteceu nele, responder a pergunta do professor e rodar o código dela, se for JavaScript.
- **Treinar:** até cinco perguntas, com o que já te confundiu e o que está há mais tempo sem revisão.
- **Procurar:** acha qualquer palavra nos passos, erros, diário e fontes.

O painel só lê: nada sai do teu computador e ele funciona sem internet. O que você escreve lá, você copia com um botão e cola no Claude Code. Pra ver o progresso novo, clica em **Atualizar** ou **Reabrir a pasta**.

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

Coloca os PDFs dos livros que você tem em `library/`. O professor lê e cita capítulo e página. Essa pasta é ignorada pelo git.

## Bom saber

- O gabarito das provas fica em `.exam-keys/` até a correção. Ele é ignorado pelo git, então existe só na tua máquina, e a prova só vale se você não espiar.
- Os agentes separados das provas precisam de suporte a subagentes, que o Claude Code tem. Onde não tiver, o professor avisa que a prova vira uma autoavaliação.

## O que tem dentro

| Caminho | O que é |
|---|---|
| `.claude/skills/tech-tutor/` | O professor. Edita aqui pra mudar como ele ensina |
| `CLAUDE.md` | Onde ficam teus dados, e o formato deles |
| `painel.html` | Teu painel visual, que abre no navegador |
| `profile.md` | Você. Criado na primeira conversa |
| `subjects/` | Um arquivo por assunto: nível, trilha, erros, fontes, diário |
| `practice/` | Exercícios e provas |
| `library/` | Teus livros |

Licença MIT.
