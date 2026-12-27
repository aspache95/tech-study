**English** · [Português](README.pt-br.md)

# tech-study

Learn any technology with an AI tutor that teaches from the official docs, asks you questions, corrects you, tests you, and raises your level over time.

## What you need

- [Claude Code](https://code.claude.com) (terminal, VS Code or the desktop app). Other agents that read markdown can follow `AGENTS.md`.
- Git is optional. Without it, download this repository as a ZIP and open the folder.
- To read PDFs (your books and some official references), install `poppler`: `sudo apt update && sudo apt install poppler-utils` on Ubuntu or WSL, `brew install poppler` on macOS.

## Start here

1. Click **Use this template** > **Create a new repository**, and set it to **Private**: your profile and progress live here. (Or download the ZIP.)
2. Open the folder in Claude Code. To check the tutor is there, type `/` and look for `tech-tutor`.
3. Say what you want to learn.

That's it. The tutor asks a few quick questions, checks your level briefly, builds your learning path and starts the first lesson, in the language you choose. Claude Code may ask your permission before creating files or running commands: that is normal, just allow it. File changes also show up on screen as the tutor saves your progress: you can ignore them and read the message at the end.

## Your panel

The tutor comes with a visual panel: `painel.html`. It reads your study files and shows everything on one screen. Its interface is in Portuguese for now.

![The tech-study panel: the path as a 3D staircase, with the tutor's question beside it](.github/painel.webp)

1. Double-click `painel.html`, or ask the tutor: "open the panel". Use Chrome or Edge.
2. Click **Escolher a pasta** (choose the folder) and pick the main folder of the repository.

If you have not studied anything yet, it starts by asking what you want to learn. After that:

- **Escada** (staircase): each step of your path is a stair that gains color when you learn it and fades when you have not reviewed it for a while.
- **Trilha** (path): every stage. Click a step to see what happened in it, answer the tutor's question and run its code, if it is JavaScript.
- **Treinar** (practice): up to five questions, from what confused you before and what has gone longest without a review.
- **Procurar** (search): finds any word in your steps, mistakes, journal and sources.

The panel only reads: nothing leaves your computer, and it works offline. What you write there, you copy with a button and paste into Claude Code. To see new progress, click **Atualizar** or **Reabrir a pasta**.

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

Drop PDFs of books you own into `library/`. The tutor reads them and cites chapter and page. That folder is ignored by git.

## Good to know

- Exam answer keys stay in `.exam-keys/` until grading. It is ignored by git, so it exists only on your machine, and the exam only means something if you don't peek.
- Separate exam agents need subagent support, which Claude Code has. Where it's missing, the tutor tells you the exam is a self-check.

## What's inside

| Path | What it is |
|---|---|
| `.claude/skills/tech-tutor/` | The tutor. Edit it to change how it teaches |
| `CLAUDE.md` | Where your data lives, and its format |
| `painel.html` | Your visual panel, opened in the browser |
| `profile.md` | You. Created on your first conversation |
| `subjects/` | One file per subject: level, path, mistakes, sources, journal |
| `practice/` | Exercises and exams |
| `library/` | Your books |

MIT licensed.
