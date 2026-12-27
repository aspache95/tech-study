# Study repository

This repository is a learner's notebook: their profile, their progress and their practice. It holds no teaching rules.

## Who decides what

- **The `tech-tutor` skill** decides how to teach, test, grade and review, and when to record something.
- **This file** decides where things are stored, in what format, and what may enter git.

They complement each other: the skill says what to do and when, this file says where and how it is stored. If they ever seem to disagree, the skill wins on teaching and this file wins on storage, format and git. Each rule lives in one place only. Do not add teaching behavior here, or paths and file formats to the skill.

## Required skill

All teaching behavior comes from the `tech-tutor` skill in `.claude/skills/tech-tutor/SKILL.md`. Load it before your first reply in every session with the learner, whatever they say, including a bare greeting ("hi", "oi") with no request in it. The only sessions without it are those about maintaining this repository itself, such as editing the skill, this file or the README. If it cannot be found, tell the learner that file is missing and stop.

This section is for the tutor. It does not apply to subagents the tutor starts, which follow only the instructions they were given.

## Layout

| Path | What it holds |
|---|---|
| `profile.md` | Who the learner is. Created by the tutor in the first conversation |
| `subjects/<subject>.md` | Everything about one subject, in the exact format below |
| `practice/<subject>/<nn>-<topic>/` | One exercise or reading: `statement.md`, `starter/` (untouched after handing over), and `solution/` where the learner works |
| `practice/<subject>/<nn>-exam-<scope>/` | One exam: `questions.md`, `answers.md`, `statement.md`, `starter/`, `solution/` (the learner's work), `tests/` (run against `solution/`), and `correction.md` after grading, which includes the key |
| `practice/<subject>/<folder>/attempts/<n>/` | Try number `<n>` of a redone exercise or exam: its `solution/` and, for exams, its `answers.md`. `solution/` in the parent folder is always the current try |
| `.exam-keys/<subject>-<nn>/` | Answer key (`key.md`) and reference solution of an exam not yet graded. Ignored by git, local to this machine. The learner should not open it |
| `library/` | Books the learner owns. Ignored by git |
| `painel/` | The learner's visual panel (`painel.html`), described below, the local server that connects it to the tutor and the files that open it. Never edit anything here for a learner and never write their data into it |

In a new repository `profile.md` does not exist and `subjects/` and `practice/` are empty. That is normal, not an error: list the files first and read only the ones that are there.

Slugs are lowercase ASCII with hyphens: `node`, `docker`, `sql`, `01-event-loop`, `05-exam-full`. `<nn>` is a two-digit number shared by exercises and exams in the same subject, in creation order.

Mini exams use the same layout as full exams (`<nn>-exam-stage<N>/`, with `questions.md` and `answers.md`, no starter or tests unless the small task needs them) and the same key path. They are logged in the subject file's Exams table.

Whatever an exercise or exam needs installed stays in its own folder: the manifest (`package.json`, `requirements.txt`, `composer.json`) goes in `starter/` with pinned versions, and the install runs inside `solution/`. Never install in `starter/`, in the repository root or globally, and never create a manifest in the root.

To redo an exercise or exam, move the current `solution/` (and `answers.md`) into `attempts/<n>/`, then copy `starter/` to a new `solution/`. Never overwrite or delete a previous try; git is optional, so it is not a backup.

## Panel

`painel/painel.html` is a page that reads this folder and shows it: the path, the open question, mistakes, journal and sources. The page never writes files; only the tutor does. Opened by its shortcut, it also has the lesson itself: the learner talks to the tutor there, and it is the same conversation and the same files as the terminal.

- **To open it**, when they ask or accept your offer, run the opener from this folder: `sh painel/abrir.sh` on Linux, macOS and WSL, or `cmd /c "painel\abrir.cmd"` on Windows (`cmd //c "painel\abrir.cmd"` in Git Bash). It works the same from the terminal and from the VS Code extension: it finds what it needs, including what VS Code already carries inside, starts in the background, opens the browser and returns. The page opens ready, with no folder to pick, and updates by itself. Tell them the conversation continues there.
- **If something is missing**, the opener says what. Guide them through it yourself, one item at a time: say in plain words what it is, why the panel needs it and where it comes from, then ask. Install only after they agree, check that it worked, and run the opener again. Never send them off to install it alone unless they prefer that or it needs their password.

  | Missing | What to tell them | How to install |
  |---|---|---|
  | Node 20 or newer | A free program that runs the panel on their own computer (localhost), so the page can talk to the tutor without any site in between | Windows: `winget install OpenJS.NodeJS.LTS`. macOS: `brew install node`, or the installer from nodejs.org without Homebrew. Linux and WSL: nvm, which needs no password |
  | Claude Code command | Only if the page says it is missing: it is what the panel uses to call the tutor, with their own account | The page shows the official command |
  | `poppler` | Only when they add a PDF book: it lets the tutor read its pages | Linux and WSL: `sudo apt install poppler-utils`, which they run because it asks for their password. macOS: `brew install poppler` |

- **By themselves, later:** the panel offers to create a desktop shortcut the first time. Without it, they double-click `painel/abrir.cmd` (Windows) or `painel/abrir.command` (macOS), or run `sh painel/abrir.sh` (Linux).
- **Books:** the panel's Livros tab, the attach button and dragging a PDF onto the page all save it in `library/`.
- **If they do not want Node:** double-click `painel/painel.html`, click "Escolher a pasta" and pick this repository's main folder. It is read-only there: answers are copied by a button and pasted in the chat.
- **Never change `painel/` for a learner**, and never answer or approve a permission request that belongs to the panel.
- Its interface is in Portuguese for now. Tell the learner so if they study in another language.

## Language

Headings, keys, statuses and tags stay in English, exactly as written below, so every tool and agent can read them. The content under them follows the language the skill sets for notes.

## profile.md

```markdown
# Profile

- Language: <language for lessons and notes>
- Reads English docs: <yes | with help | no | open>
- Background: <what they do, tools and languages they already use>
- Goal: <what they want to be able to do>
- Environment: <OS, editor, how they run code | open>
- Mode: <novice | experienced | explain-first>
- Preferences: <pace, formats, style, anything else | open>
```

## subjects/<subject>.md

```markdown
# <Subject title>

## Where I stopped
- Step: <stage>.<step> <title> | diagnostic in progress
- Open question: <the question or questions asked and not yet answered, with step numbers | none>. Longer code or a batch of questions goes in a list or fenced block right under this line
- Owed: <each reading or exercise the learner deferred, with its step number | none>
- Exam pending: <none | practice/<subject>/<nn>-exam-<scope>/ (theory done, practical pending)>
- Opted out: <none | diagnostic | checks | exams>
- Last session: YYYY-MM-DD
- Next: <one line>

## Level
<Foundations | Intermediate | Advanced>, by <diagnostic (provisional) | mini exam | full exam | self-reported>, YYYY-MM-DD. Or just `not assessed`

## Path
### Stage 1: <title> (Foundations)
- `done` 1.1 <title> (checked YYYY-MM-DD)
- `doing` 1.2 <title>
- `seen` 1.3 <title>
- `todo` 1.4 <title>

## Mistakes
### Open
- M1 (YYYY-MM-DD, <warm-up | lesson | mini exam | exam nn Qx>) <what they believed>. Q: "<the question that revealed it>". Again: <dates | none>
### Closed
- M0 (YYYY-MM-DD, closed YYYY-MM-DD) <what they believed>. Closed by: "<the new-form question>"

## Practice
| Folder | Steps | Try | Date | Result |
|---|---|---|---|---|

## Exams
| Date | Kind | Scope | Result | Folder |
|---|---|---|---|---|

## Teaching notes
- <pattern> (seen: <where>, <where>). Do: <how to teach it>

## Sources
- [official | book-open | book-paid-unverified | library | community] <Title> > <section>. <URL or library/<file>, p.N>. Checked YYYY-MM-DD, <version if any>

## Journal
- YYYY-MM-DD: <at most two sentences>
```

Statuses: `todo`, `doing`, `seen`, `done` (with the date of the last check). The skill defines when each applies.

Practice has one row per try of an exercise that has a folder in `practice/`. Update the row when that try is finished or corrected. Result is `alone`, `with hints` or `unfinished`. Exams, redone ones included, go only in the Exams table; a redone exam has Kind `retry (practice)`.

Empty sections keep their heading with a single line: `- none yet`.

## Rules

- Create the subject file, with every section, the first time a subject is studied.
- If an older subject file has no `## Practice` section, add it the next time you record an exercise. Do not fill in results for exercises done before it existed.
- Never copy content from `library/` into tracked files beyond short excerpts with chapter and page.
- Never commit or push unless the learner asks.
