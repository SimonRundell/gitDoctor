# Git Doctor

An interactive Git tutorial built for Level 2, BTEC Level 3 and T-Level students. It presents a simulated terminal with pop-up callouts that walk through the core Git workflow step by step, then hands over to a free-practice sandbox using the same simulated repository engine.

## Covers

- What Git is and why it's used
- `git init`, `git status`, `git add`, `git commit`
- `git log`
- `.gitignore`
- Remotes: `git remote`, `git push`
- Branches: `git branch`, `git switch`
- `git merge`, including a guided merge conflict and how to resolve it
- A free-practice sandbox with a command cheat sheet

Nothing typed into the terminal touches a real Git repository - `src/engine/gitEngine.js` is a small self-contained simulation of Git's working directory / staging area / commit history model.

## Running locally

```bash
npm install
npm run dev
```

## Stack

React + Vite + JavaScript, single stylesheet (`src/index.css`), no backend required.

## Teaching Notes

### Suggested delivery

The eleven lessons build one continuous project (a tiny two-file website), so they work best run in order rather than dipped into at random. A rough four-session breakdown:

1. **Whole class, projector, teacher-led (Lessons 0–4)** - what Git is, `init`, `status`, `add`, `commit`. Walk through it as a class, pausing on each pop-up callout to check understanding before pressing on. This is the conceptually densest stretch (staging area vs. working directory vs. commit history), so it benefits most from being talked through live rather than read alone.
2. **Independent or paired practice (Lessons 5–7)** - `log`, `.gitignore`, remotes/`push`. Comfortably self-paced once the class has seen the core loop once. Good point to let students work through at their own speed while you circulate.
3. **Branches and the first conflict (Lessons 8–10)** - the single biggest conceptual jump in the whole sequence is lesson 10, where two branches edit the same line and the merge fails on purpose. Consider pairing students for this one, or running it as a second teacher-led block - reading conflict markers correctly the first time matters more than speed.
4. **Sandbox** - free practice against the same engine, with a command cheat sheet permanently visible in the drawer. Good as a plenary task ("recreate what we just did from memory") or as a standing resource students return to before an assessed practical.

### Which lessons suit which level

- **NCFE Level 2**: Lessons 0–7 cover everything typically needed - the core save/stage/commit loop, viewing history, ignoring files, and pushing to a remote. Branching can be skipped or shown as a demo only.
- **BTEC Level 3 / T-Level**: The full sequence (0–10) is appropriate, including branching, merging and conflict resolution, which come up directly in coursework/portfolio work involving collaboration or version control evidence.

There's no built-in difficulty toggle - it's one linear path - but "Skip to sandbox" in the header lets a confident student (or a repeat pass) jump straight to free practice.

### Common misconceptions worth addressing out loud

- **Git ≠ GitHub.** The tool makes this point once in lesson 0, but it's worth restating - students often use the names interchangeably.
- **`git add` doesn't send anything anywhere.** It only moves a change into the local staging area; nothing leaves the computer until `git push`.
- **`git commit` doesn't upload to GitHub either.** Commits are local until pushed - a common source of "I committed it, why isn't it online?" confusion.
- **A merge conflict is not a mistake.** It's normal, recoverable, and extremely common on real projects. Lesson 10 is designed to make that point by walking students through one deliberately, with a safe, undo-able ending.

### Running it in class

- **No accounts, no server, no data saved between visits.** Progress lives only in memory for the current page load - refreshing, or clicking Reset, starts the whole walkthrough over from Lesson 0. Plan for students to complete a sitting in one go, or to note down which lesson they'd reached if a session gets interrupted.
- **The terminal is entirely simulated** (see `src/engine/gitEngine.js`) - safe for students who've never opened a real terminal, and nothing they type can break anything. It's a deliberate stepping stone, not a replacement for eventually using real Git - once a class is confident here, following up with a real repository (GitHub Desktop, VS Code's built-in Git panel, or a real terminal) is a natural next step.
- **Command history works like a real shell** - Up/Down arrow recalls previously typed commands in both the walkthrough and the sandbox, which is worth mentioning to students used to bash or PowerShell.
- **Static site, no backend.** It can be deployed anywhere that serves static files (a school VLE, GitHub Pages, or similar) with no server-side setup.

## License

Released under [CC BY-NC-SA 4.0](LICENSE).
