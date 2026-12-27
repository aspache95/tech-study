**English** · [Português](README.pt-br.md)

# tech-study

Learn any technology with an AI tutor that teaches from the official docs, asks you questions, corrects you, tests you, and raises your level over time.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/painel-escuro.webp">
  <img src=".github/painel.webp" alt="The tech-study panel: the conversation with the tutor on one side and the path as a 3D staircase on the other">
</picture>

## Start here

1. **Install Claude Code and sign in.** In VS Code, it is the [Claude Code extension](https://marketplace.visualstudio.com/items?itemName=anthropic.claude-code). In the terminal, follow the [install guide](https://code.claude.com/docs/en/quickstart). Lessons use your own account, which needs access to Claude Code (the free plan does not have it).
2. **[Download tech-study](https://github.com/aspache95/tech-study/archive/refs/heads/main.zip)**, extract the ZIP and open the folder: in VS Code, **File** > **Open Folder**; in the terminal, go into the folder and run `claude`. If you are asked whether you trust the folder, confirm.
3. **Say "hi" to Claude.**

From there the tutor guides you, in the language you choose. It explains how everything works, asks whether it can open the panel and, if something needs installing, says what it is and why before asking your permission. The panel opens in your browser, on your computer only, and the lesson continues there. The panel's own buttons and messages are in Portuguese for now.

**Next time**, use the shortcut the panel offers to create on your desktop, or say "open the panel". If you would rather stay in the VS Code or terminal conversation, that works too: it is the same tutor and the same study.

<details>
<summary><b>Want to open it without Claude, or something went wrong?</b></summary>

Double-click `Abrir painel.cmd` (Windows) or `Abrir painel.command` (Mac). On Linux, run `sh abrir-painel.sh`.

Systems are often wary of files downloaded from the internet. The files that open the panel are short, and you can read them in a text editor first.

- **Windows, "Windows protected your PC":** click **More info**, then **Run anyway**.
- **Windows, it asks you to extract the folder:** you opened it from inside the ZIP. Right-click the ZIP, choose **Extract All** and open it from the extracted folder.
- **Mac, it says the file cannot be verified:** open **System Settings** > **Privacy & Security**, scroll down and click **Open Anyway**.
- **Node is missing:** it is the free program that runs the panel on your computer. Ask the tutor to install it, or get it at [nodejs.org](https://nodejs.org/en/download).
- **The browser shows a page full of text:** the file was opened by the browser. Open it from the folder, in File Explorer.
- **None of that worked:** open Claude Code in this folder and say what happened. The tutor helps you.

</details>

## Your panel

- **Aula** (lesson): the conversation with the tutor, with your staircase beside it.
- **Escada** (staircase): each step is a stair that gains color when you learn it and fades when you have not reviewed it for a while.
- **Trilha** (path): every stage. Click a step to see what happened in it, answer the tutor's question and run its code, if it is JavaScript.
- **Treinar** (practice): up to five questions, from what confused you before and what has gone longest without a review.
- **Procurar** (search): finds any word in your steps, mistakes, journal and sources.
- **Livros** (books): your PDFs. You can also use the paper clip beside the message box or drag the file onto the page.

The sun or moon at the top switches between light and dark. The first time, it follows your computer.

**Good to know:**

- **The panel and the terminal are the same study.** What you do in one shows up in the other. You just cannot talk through both at once in the same conversation: the panel tells you. To move to the terminal, click **Continuar no terminal** and paste the command. For VS Code, open Claude there and say "continue where I stopped".
- **The tutor saves on its own only in your notebook** (`profile.md`, `subjects/`, `practice/` and the exam answer keys). To run commands, open pages or change any other file, it asks.
- **Only your computer can reach the panel.** It uses a new key each time it starts and turns itself off about 15 minutes after you close the page. The conversation goes through your Claude account, as in the terminal.
- **Without Node you can look, but not talk:** open `painel.html` in Chrome or Edge and choose this folder.

## What to say

| You say | What happens |
|---|---|
| "I want to learn Docker" | Short level check, then a path built for you |
| "Continue where I stopped" | Picks up exactly where you left off |
| "Test me" | A short exam, or a full one with a challenge you solve without AI |
| "I finished the exam" | A short chat about your solution, then a guided correction with other ways to solve it |
| "Review my mistakes" | Quick questions on what you got wrong before |
| "How does this work?" | A short explanation of the lessons, the sources and the exams |
| "Open the panel" | Opens the visual page with your path in the browser |
| "My progress" | How much of each stage of your path is done, and what comes next |
| "My exercises" | A list of what you have done, with the result of each one |
| "I want to redo exercise 3" | Starts from scratch, keeps your previous try and compares both at the end |
| "I'm stopping for today" | Saves where you are |

Progress is saved as you go, so you can just close the window.

## How it teaches

- Every claim is checked against the **official documentation** first. It shows you the exact page and section so you can read it yourself. Then books, then the community.
- It asks questions and gives you a hint before the answer. If you are new to the subject, it explains first. Too many questions, or too few? Just say so and it adjusts. If you are tired, it gets that too.
- For every concept: the problem it solves, how it works, the alternatives, when not to use it, and how people use it today.
- The amount of practice changes with you: where you get stuck, more exercises show up; where you are already solid, a single task can move you several steps ahead.
- If an exercise needs a library, it is installed only in that exercise's folder, so your subjects never get in each other's way.
- A step only counts as done when you can apply it on your own.
- Exams are written and graded by a separate agent that never saw your lessons, so they measure what you can actually do. Your mistakes change how the next lessons are taught.

## Your books

Save PDFs of books you own through the panel's **Livros** tab, or put them straight into `library/`. The tutor reads them and cites chapter and page. That folder is ignored by git.

For it to read PDFs, install `poppler`: `sudo apt update && sudo apt install poppler-utils` on Ubuntu or WSL, `brew install poppler` on macOS.

## Keep a copy on GitHub (optional)

Instead of the ZIP, click **Use this template** > **Create a new repository** and set it to **Private**: your profile and progress live there. Then clone it to your computer.

## Updating

Copies you already downloaded do not update themselves. If you have a pending exam, finish it first. Then:

1. Download the new ZIP and extract it into **another folder**, leaving the old one alone.
2. Copy from the old folder to the new one: `profile.md`, `subjects`, `practice` and `library`. Those are your studies.
3. Open the panel from the new folder and check that your path is there. Only then delete the old one.

The old conversation does not come along, but the tutor picks up where you stopped, because that is saved in your studies.

## Good to know

- Exam answer keys stay in `.exam-keys/` until grading. It is ignored by git, so it exists only on your machine, and the exam only means something if you don't peek.
- Separate exam agents need subagent support, which Claude Code has. Where it's missing, the tutor tells you the exam is a self-check.
- Talking in the panel works only with Claude Code. Other agents that read markdown can follow `AGENTS.md` from the terminal, but that has not been tested.

## What's inside

| Path | What it is |
|---|---|
| `.claude/skills/tech-tutor/` | The tutor. Edit it to change how it teaches |
| `CLAUDE.md` | Where your data lives, and its format |
| `Abrir painel.cmd`, `Abrir painel.command`, `abrir-painel.sh` | Open the panel on Windows, Mac and Linux |
| `painel.html`, `painel-local/` | The panel, and what connects it to the tutor |
| `profile.md` | You. Created on your first conversation |
| `subjects/` | One file per subject: level, path, mistakes, sources, journal |
| `practice/` | Exercises and exams |
| `library/` | Your books |

MIT licensed.
