/**
 * lessons.js
 *
 * The full walkthrough curriculum. Each lesson runs against the same shared
 * GitEngine instance, so the "project" the student is working on carries on
 * from one lesson to the next, just like a real piece of coursework.
 *
 * Step shape:
 *   expectedCommands - array of command strings that count as correct for this step
 *                      (matched case-insensitively, so wording/capitalisation in
 *                      free text like a commit message does not have to be exact)
 *   expectedPattern  - optional RegExp alternative to expectedCommands, for steps
 *                      where part of the command is up to the student (e.g. a
 *                      GitHub username in a remote URL)
 *   instruction      - short "do this" line shown in the terminal
 *   calloutPosition  - where the pop-up callout appears around the terminal
 *   calloutText      - short, plain-English explanation shown in the callout
 *   notes            - longer explanation + examples shown in the right-hand drawer
 */

export const lessons = [
	{
		id: 'what-is-git',
		title: '0. What is Git?',
		summary: 'Why we use version control at all',
		intro:
			'Before typing anything, it helps to know what problem Git actually solves. Read the callout, then try the one command below.',
		steps: [
			{
				expectedCommands: ['git --version'],
				instruction: 'Type git --version and press Enter to check Git is installed.',
				calloutPosition: 'top-right',
				calloutText:
					'Git saves snapshots of your project as you work, so you can always go back to an earlier version, and see exactly what changed and when.',
				notes:
					'Without version control, most people end up with folders called "project", "project-final", "project-final-v2", "project-ACTUAL-final". Git replaces that mess with a proper history.\n\nGit is not the same as GitHub. Git is the tool that runs on your computer and tracks changes. GitHub is a website that stores a copy of your Git history online, so you can back it up and work with other people.\n\nEvery serious software project uses version control - it is one of the most useful habits you can build early.',
			},
		],
	},
	{
		id: 'init',
		title: '1. Starting a repository',
		summary: 'git init',
		intro:
			'You have been given a small starter project (index.html and style.css). Turn the folder into a Git repository so it can start tracking changes.',
		steps: [
			{
				expectedCommands: ['git init'],
				instruction: 'Type git init and press Enter.',
				calloutPosition: 'bottom-right',
				calloutText:
					'git init creates a hidden .git folder. That folder is the entire repository - it is where every snapshot of your project will be stored.',
				notes:
					'You only run git init once per project, right at the start. It does not touch any of your existing files - index.html and style.css are untouched, Git just starts watching the folder.\n\nIf you ever see the error "fatal: not a git repository", it means you are in a folder that has not been initialised yet, or you are in the wrong folder entirely.',
			},
		],
	},
	{
		id: 'status',
		title: '2. Checking in — git status',
		summary: 'git status',
		intro:
			'git status is the command you will type more than any other. It tells you exactly what state your project is in right now.',
		steps: [
			{
				expectedCommands: ['git status'],
				instruction: 'Type git status and press Enter.',
				calloutPosition: 'top-right',
				calloutText:
					'"Untracked files" means Git can see these files exist, but has never been asked to keep an eye on them yet.',
				notes:
					'Get into the habit of running git status before and after almost everything you do in Git. It never changes anything - it just reports back, so it is completely safe to run as often as you like.\n\nRight now index.html and style.css show up as untracked, because Git knows they exist but has not been told to track their history yet.',
			},
		],
	},
	{
		id: 'add',
		title: '3. Staging changes — git add',
		summary: 'git add',
		intro: 'Staging is how you choose exactly which changes will go into your next snapshot.',
		steps: [
			{
				expectedCommands: ['git add index.html'],
				instruction: 'Stage index.html on its own: git add index.html',
				calloutPosition: 'bottom-left',
				calloutText:
					'This moves index.html into the "staging area" - a holding pen for changes you are about to save. It does not save anything yet.',
				notes:
					'You can stage one file at a time (git add filename), several files by listing them, or everything at once with git add .\n\nStaging exists so you can build a commit out of only the changes that belong together, even if you have been editing several unrelated files.',
			},
			{
				expectedCommands: ['git status'],
				instruction: 'Check the result: git status',
				calloutPosition: 'top-right',
				calloutText: 'index.html has moved into "Changes to be committed". style.css is still untracked.',
				notes: 'Notice Git clearly separates what is staged (ready to save) from what is not.',
			},
			{
				expectedCommands: ['git add .'],
				instruction: 'Stage everything that is left: git add .',
				calloutPosition: 'bottom-right',
				calloutText: 'The dot means "everything in this folder". Both files are now staged.',
				notes: 'git add . is the most common way to stage changes once you are happy with everything you have written.',
			},
		],
	},
	{
		id: 'commit',
		title: '4. Saving a snapshot — git commit',
		summary: 'git commit -m "message"',
		intro: 'A commit is a permanent, named snapshot of everything currently staged.',
		steps: [
			{
				expectedCommands: ['git commit -m "Initial commit"', 'git commit -m "First commit"'],
				instruction: 'Commit your staged files: git commit -m "Initial commit"',
				calloutPosition: 'top-right',
				calloutText:
					'Every commit needs a message describing what changed. This one gets a unique ID (a "hash") that identifies this exact snapshot forever.',
				notes:
					'Good commit messages are short and describe what changed, e.g. "Add navigation bar" or "Fix broken image link" - not "stuff" or "updates".\n\nOnce something is committed, you can always get back to it later, even if you delete or completely rewrite the file afterwards.',
			},
		],
	},
	{
		id: 'log',
		title: '5. Viewing history — git log',
		summary: 'git log',
		intro: 'Now there is a commit, you can look back through the project history.',
		steps: [
			{
				expectedCommands: ['git log'],
				instruction: 'Type git log and press Enter.',
				calloutPosition: 'bottom-left',
				calloutText: 'This shows every commit on the current branch, newest first, with its full hash and message.',
				notes: 'The full hash is long and not very memorable - that is what --oneline is for.',
			},
			{
				expectedCommands: ['git log --oneline'],
				instruction: 'Try the shorter version: git log --oneline',
				calloutPosition: 'top-right',
				calloutText: 'Same history, condensed to one line per commit with a shortened hash. Much easier to scan.',
				notes: 'You will use git log --oneline constantly once your project has more than a couple of commits.',
			},
		],
	},
	{
		id: 'gitignore',
		title: '6. Ignoring files — .gitignore',
		summary: '.gitignore',
		intro:
			"Not every file belongs in your history - personal notes, passwords, or auto-generated files should usually be left out.",
		steps: [
			{
				expectedCommands: ['touch notes.txt'],
				instruction: "Your editor has just created a scratch file. Simulate that: touch notes.txt",
				calloutPosition: 'bottom-right',
				calloutText: 'touch is a normal terminal command (not Git) that creates an empty file. notes.txt now exists in your project.',
				notes: 'touch is a genuinely useful command outside of Git too - it is one of the quickest ways to create a new empty file from the terminal.',
			},
			{
				expectedCommands: ['echo "notes.txt" > .gitignore'],
				instruction: 'Create a .gitignore file listing notes.txt: echo "notes.txt" > .gitignore',
				calloutPosition: 'top-right',
				calloutText:
					'.gitignore is just a plain text file listing things Git should never track - one pattern per line.',
				notes:
					'Typical things people add to .gitignore: personal notes, password/config files, and big folders like node_modules that can always be reinstalled.\n\nOnce a pattern is in .gitignore, git status will stop mentioning it as untracked.',
			},
			{
				expectedCommands: ['git status'],
				instruction: 'Check the effect: git status',
				calloutPosition: 'bottom-left',
				calloutText: 'notes.txt has disappeared from the untracked list. Only .gitignore itself shows up, because that file should be tracked.',
				notes: 'Committing .gitignore itself is good practice, so anyone else who works on the project (or a future you) gets the same rules.',
			},
			{
				expectedCommands: ['git add .gitignore'],
				instruction: 'Stage the .gitignore file: git add .gitignore',
				calloutPosition: 'top-right',
				calloutText: 'Yes - .gitignore is a normal file, and it needs to be staged and committed like any other.',
				notes: '',
			},
			{
				expectedCommands: ['git commit -m "Add gitignore"', 'git commit -m "Add .gitignore"'],
				instruction: 'Commit it: git commit -m "Add gitignore"',
				calloutPosition: 'bottom-right',
				calloutText: 'Done. From now on notes.txt is permanently invisible to Git in this project.',
				notes: '',
			},
		],
	},
	{
		id: 'remotes',
		title: '7. Remotes — pushing to GitHub',
		summary: 'git remote, git push',
		intro:
			'So far everything has happened only on your own computer. A remote is a copy of the repository hosted somewhere else, usually GitHub.',
		steps: [
			{
				expectedPattern: /^git remote add origin https:\/\/github\.com\/[\w-]+\/[\w.-]+\.git$/i,
				instruction:
					'Link this project to a (pretend) GitHub repository - swap in your own name or username for "simon": git remote add origin https://github.com/simon/project.git',
				calloutPosition: 'top-right',
				calloutText:
					'"origin" is just the nickname Git gives to your main remote by convention. This step does not upload anything yet - it just remembers the address. Any username works here - it is not checked against a real account.',
				notes: 'In real life you would create an empty repository on GitHub first, then copy its URL for this exact command.',
			},
			{
				expectedCommands: ['git remote -v'],
				instruction: 'Confirm it worked: git remote -v',
				calloutPosition: 'bottom-left',
				calloutText: 'Shows the remote name and URL, once for fetching (downloading) and once for pushing (uploading).',
				notes: '',
			},
			{
				expectedCommands: ['git push -u origin main'],
				instruction: 'Upload your commits: git push -u origin main',
				calloutPosition: 'bottom-right',
				calloutText:
					'This uploads every commit on your main branch to GitHub. The -u flag remembers this pairing, so next time you can just type git push.',
				notes:
					'push = upload your commits to the remote.\npull = download commits from the remote that you do not have yet.\n\nIf you and a classmate are both pushing to the same repository, always pull before you start work, and again before you push.',
			},
		],
	},
	{
		id: 'branches',
		title: '8. Branches',
		summary: 'git branch, git switch',
		intro:
			'A branch is a separate line of development. It lets you try something new without touching the working version of your project.',
		steps: [
			{
				expectedCommands: ['git branch'],
				instruction: 'List existing branches: git branch',
				calloutPosition: 'top-right',
				calloutText: 'The * marks which branch you are currently on. Right now there is only main.',
				notes: 'main (sometimes called master on older projects) is normally treated as the finished, working version of the project.',
			},
			{
				expectedCommands: ['git branch feature-navbar'],
				instruction: 'Create a new branch for a piece of work: git branch feature-navbar',
				calloutPosition: 'bottom-left',
				calloutText: 'This creates a new branch starting from wherever main currently is. You are still on main until you switch.',
				notes: 'Good branch names describe the piece of work, e.g. feature-navbar, fix-broken-link, add-contact-form.',
			},
			{
				expectedCommands: ['git switch feature-navbar'],
				instruction: 'Move onto the new branch: git switch feature-navbar',
				calloutPosition: 'top-right',
				calloutText:
					'Your working files just changed to match this branch. Any commits you make now only affect feature-navbar, not main.',
				notes: 'git checkout feature-navbar does the same job - switch is the newer, clearer command for changing branches.',
			},
			{
				expectedCommands: ['touch navbar.html'],
				instruction: 'Create the file for this feature: touch navbar.html',
				calloutPosition: 'bottom-right',
				calloutText: '',
				notes: '',
			},
			{
				expectedCommands: ['git add navbar.html'],
				instruction: 'Stage it: git add navbar.html',
				calloutPosition: 'top-right',
				calloutText: '',
				notes: '',
			},
			{
				expectedCommands: ['git commit -m "Add navbar"'],
				instruction: 'Commit it: git commit -m "Add navbar"',
				calloutPosition: 'bottom-left',
				calloutText: 'This commit exists only on feature-navbar. main has no idea navbar.html exists yet.',
				notes: 'This is the whole point of branches - main stays safe and working while you experiment elsewhere.',
			},
		],
	},
	{
		id: 'merge',
		title: '9. Merging branches',
		summary: 'git merge',
		intro: 'Once a branch is finished and tested, you bring its changes back into main.',
		steps: [
			{
				expectedCommands: ['git switch main'],
				instruction: 'Go back to main first: git switch main',
				calloutPosition: 'top-right',
				calloutText: 'You always merge from the branch you want changes brought into.',
				notes: '',
			},
			{
				expectedCommands: ['git merge feature-navbar'],
				instruction: 'Bring the feature branch in: git merge feature-navbar',
				calloutPosition: 'bottom-right',
				calloutText:
					'Because main had not changed since the branch was created, Git can just "fast-forward" - it simply moves main up to match feature-navbar. navbar.html now exists on main too.',
				notes: 'A fast-forward merge is the simplest possible case: no conflicting changes to work out, Git just catches main up.',
			},
		],
	},
	{
		id: 'conflict',
		title: '10. When merges collide',
		summary: 'resolving a merge conflict',
		intro:
			"Sometimes two branches change the same part of the same file in different ways. Git cannot guess which version you want, so it asks you to decide. This is called a conflict.",
		steps: [
			{
				expectedCommands: ['git branch style-a'],
				instruction: 'Create a branch: git branch style-a',
				calloutPosition: 'top-right',
				calloutText: '',
				notes: '',
			},
			{
				expectedCommands: ['git switch style-a'],
				instruction: 'Switch to it: git switch style-a',
				calloutPosition: 'bottom-left',
				calloutText: '',
				notes: '',
			},
			{
				expectedCommands: ['echo "body { font-family: sans-serif; color: blue; }" > style.css'],
				instruction: 'Change the CSS: echo "body { font-family: sans-serif; color: blue; }" > style.css',
				calloutPosition: 'bottom-right',
				calloutText: '',
				notes: '',
			},
			{
				expectedCommands: ['git add style.css'],
				instruction: 'Stage it: git add style.css',
				calloutPosition: 'top-right',
				calloutText: '',
				notes: '',
			},
			{
				expectedCommands: ['git commit -m "Make text blue"'],
				instruction: 'Commit it: git commit -m "Make text blue"',
				calloutPosition: 'bottom-left',
				calloutText: '',
				notes: '',
			},
			{
				expectedCommands: ['git switch main'],
				instruction: 'Back to main: git switch main',
				calloutPosition: 'top-right',
				calloutText: '',
				notes: '',
			},
			{
				expectedCommands: ['echo "body { font-family: sans-serif; color: green; }" > style.css'],
				instruction: 'Make a different change on main: echo "body { font-family: sans-serif; color: green; }" > style.css',
				calloutPosition: 'bottom-right',
				calloutText: 'Both branches have now edited the same line of style.css in different ways. This is exactly how conflicts happen in real projects.',
				notes: '',
			},
			{
				expectedCommands: ['git add style.css'],
				instruction: 'Stage it: git add style.css',
				calloutPosition: 'top-right',
				calloutText: '',
				notes: '',
			},
			{
				expectedCommands: ['git commit -m "Make text green"'],
				instruction: 'Commit it: git commit -m "Make text green"',
				calloutPosition: 'bottom-left',
				calloutText: '',
				notes: '',
			},
			{
				expectedCommands: ['git merge style-a'],
				instruction: 'Now try to merge: git merge style-a',
				calloutPosition: 'bottom-right',
				calloutText:
					'CONFLICT! Git has marked the file with <<<<<<< HEAD, =======, and >>>>>>> style-a. Everything between those markers is the part it could not decide on.',
				notes:
					'<<<<<<< HEAD down to ======= is your current version (main).\n======= down to >>>>>>> style-a is the incoming version.\n\nTo fix it: open the file, delete the markers and whichever line you do not want, keeping just the line you want to keep.',
			},
			{
				expectedCommands: ['echo "body { font-family: sans-serif; color: blue; }" > style.css'],
				instruction: 'Resolve it by rewriting the file with just the version you want to keep: echo "body { font-family: sans-serif; color: blue; }" > style.css',
				calloutPosition: 'top-right',
				calloutText: 'In a real code editor you would edit the file directly. Here, re-writing it has the same effect - the conflict markers are gone.',
				notes: '',
			},
			{
				expectedCommands: ['git add style.css'],
				instruction: 'Stage the resolved file: git add style.css',
				calloutPosition: 'bottom-left',
				calloutText: 'Staging a conflicted file tells Git "this is resolved now".',
				notes: '',
			},
			{
				expectedCommands: ['git commit -m "Resolve merge conflict"'],
				instruction: 'Finish the merge: git commit -m "Resolve merge conflict"',
				calloutPosition: 'bottom-right',
				calloutText: 'Conflict resolved. Both branches are now merged into one agreed version.',
				notes: 'Conflicts feel alarming the first time but they are completely normal and recoverable. Read the markers carefully, decide what should survive, then add and commit.',
			},
		],
	},
]

/** Flat cheat-sheet of commands shown in the sandbox stage. */
export const commandCheatSheet = [
	{ command: 'git init', description: 'Turn the current folder into a Git repository' },
	{ command: 'git status', description: 'Show what has changed and what is staged' },
	{ command: 'git add <file>', description: 'Stage a file (or . for everything)' },
	{ command: 'git commit -m "message"', description: 'Save a snapshot of staged changes' },
	{ command: 'git log / git log --oneline', description: 'View commit history' },
	{ command: 'git branch [name]', description: 'List branches, or create a new one' },
	{ command: 'git switch <name>', description: 'Change to a different branch' },
	{ command: 'git switch -c <name>', description: 'Create and switch to a new branch' },
	{ command: 'git merge <name>', description: 'Bring another branch into the current one' },
	{ command: 'git remote add origin <url>', description: 'Link a remote (e.g. GitHub) repository' },
	{ command: 'git push / git pull', description: 'Upload / download commits from the remote' },
	{ command: 'ls / cat <file> / touch <file>', description: 'List, view, and create files' },
]
