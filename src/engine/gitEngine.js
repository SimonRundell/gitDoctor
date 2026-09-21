/**
 * gitEngine.js
 *
 * A small, self-contained simulation of core Git behaviour, used to power
 * both the guided walkthrough and the free-play sandbox terminal. It is
 * NOT a real Git implementation - it models just enough of the three-tree
 * system (working directory / staging index / commit history) to produce
 * realistic-looking output for teaching purposes.
 *
 * The engine is intentionally framework-agnostic (no React inside it) so
 * it can be unit-tested or reused on its own.
 */

/** Files present in a brand new starter project, before any git commands run. */
const STARTER_FILES = {
	'index.html': '<!doctype html>\n<html>\n  <body>\n    <h1>My Project</h1>\n  </body>\n</html>\n',
	'style.css': 'body {\n  font-family: sans-serif;\n}\n',
}

/**
 * Splits a raw command line into tokens, keeping the contents of any
 * "double quoted" section together as a single token (so `-m "first commit"`
 * becomes ['-m', 'first commit']).
 * @param {string} line
 * @returns {string[]}
 */
function tokenize(line) {
	const tokens = []
	const regex = /"([^"]*)"|(\S+)/g
	let match
	while ((match = regex.exec(line)) !== null) {
		tokens.push(match[1] !== undefined ? match[1] : match[2])
	}
	return tokens
}

/** Produces a short fake commit hash, e.g. "a3f9c1d". */
function makeHash() {
	return Math.floor(Math.random() * 0xfffffff)
		.toString(16)
		.padStart(7, '0')
}

export class GitEngine {
	constructor() {
		this.reset()
	}

	/** Restores the engine to a freshly-started-project state. */
	reset() {
		/** @type {Object<string,string>} files physically in the working directory */
		this.workingFiles = { ...STARTER_FILES }
		/** @type {Object<string,string>} staged snapshot (the "index") */
		this.index = {}
		/** @type {Array<{hash:string,message:string,parent:string|null,snapshot:Object<string,string>}>} */
		this.commits = []
		/** @type {Object<string,string|null>} branch name -> commit hash */
		this.branches = { main: null }
		this.currentBranch = 'main'
		this.initialized = false
		/** @type {{url:string, branches:Object<string,string|null>, commits:Array}|null} */
		this.remote = null
		/** @type {{file:string, ours:string, theirs:string}|null} */
		this.conflict = null
		this.mergeSourceBranch = null
	}

	/** @returns {object|null} the commit object at the tip of the current branch */
	getHeadCommit() {
		const hash = this.branches[this.currentBranch]
		return this.commits.find((c) => c.hash === hash) || null
	}

	/** @returns {Object<string,string>} file contents as of the last commit on the current branch */
	getHeadSnapshot() {
		const head = this.getHeadCommit()
		return head ? head.snapshot : {}
	}

	/**
	 * Runs one command line against the simulated repository.
	 * @param {string} raw
	 * @returns {{ok:boolean, lines:string[]}}
	 */
	run(raw) {
		const line = raw.trim()
		if (!line) return { ok: true, lines: [] }
		const tokens = tokenize(line)
		const cmd = tokens[0]

		if (cmd === 'git') return this.runGit(tokens.slice(1))
		if (cmd === 'ls') return this.runLs()
		if (cmd === 'cat') return this.runCat(tokens[1])
		if (cmd === 'touch') return this.runTouch(tokens[1])
		if (cmd === 'echo') return this.runEcho(tokens.slice(1), line)
		if (cmd === 'pwd') return { ok: true, lines: ['C:/Users/student/project'] }
		if (cmd === 'clear') return { ok: true, lines: [], clear: true }
		if (cmd === 'help') return this.runHelp()

		return { ok: false, lines: [`bash: ${cmd}: command not found`] }
	}

	// --- non-git helper commands -------------------------------------------------

	runLs() {
		const names = Object.keys(this.workingFiles).sort()
		if (names.length === 0) return { ok: true, lines: ['(no files yet)'] }
		return { ok: true, lines: [names.join('  ')] }
	}

	runCat(filename) {
		if (!filename) return { ok: false, lines: ['usage: cat <file>'] }
		if (!(filename in this.workingFiles)) {
			return { ok: false, lines: [`cat: ${filename}: No such file or directory`] }
		}
		return { ok: true, lines: this.workingFiles[filename].split('\n') }
	}

	runTouch(filename) {
		if (!filename) return { ok: false, lines: ['usage: touch <file>'] }
		if (!(filename in this.workingFiles)) this.workingFiles[filename] = ''
		return { ok: true, lines: [] }
	}

	/**
	 * Supports `echo "text" > file` (overwrite) and `echo "text" >> file` (append).
	 */
	runEcho(tokens, rawLine) {
		const match = rawLine.match(/^echo\s+"([^"]*)"\s*(>>|>)\s*(\S+)$/)
		if (!match) {
			return { ok: true, lines: [tokens.join(' ').replace(/^"|"$/g, '')] }
		}
		const [, text, redirect, filename] = match
		const existing = this.workingFiles[filename] || ''
		this.workingFiles[filename] =
			redirect === '>>' ? (existing ? existing + '\n' + text : text) : text
		return { ok: true, lines: [] }
	}

	runHelp() {
		return {
			ok: true,
			lines: [
				'Available commands in this simulation:',
				'  git init, git status, git add, git commit -m "message"',
				'  git log, git log --oneline',
				'  git branch [name], git checkout [-b] <name>, git switch [-c] <name>',
				'  git merge <branch>',
				'  git remote add origin <url>, git remote -v, git push, git pull',
				'  ls, cat <file>, touch <file>, echo "text" > file, clear',
			],
		}
	}

	// --- git subcommands -----------------------------------------------------

	runGit(args) {
		const sub = args[0]
		switch (sub) {
			case 'init':
				return this.gitInit()
			case 'status':
				return this.gitStatus()
			case 'add':
				return this.gitAdd(args.slice(1))
			case 'commit':
				return this.gitCommit(args.slice(1))
			case 'log':
				return this.gitLog(args.slice(1))
			case 'branch':
				return this.gitBranch(args.slice(1))
			case 'checkout':
				return this.gitCheckout(args.slice(1))
			case 'switch':
				return this.gitSwitch(args.slice(1))
			case 'merge':
				return this.gitMerge(args.slice(1))
			case 'remote':
				return this.gitRemote(args.slice(1))
			case 'push':
				return this.gitPush(args.slice(1))
			case 'pull':
				return this.gitPull(args.slice(1))
			case '--version':
				return { ok: true, lines: ['git version 2.43.0'] }
			case undefined:
				return { ok: false, lines: ['usage: git <command> [<args>]'] }
			default:
				return { ok: false, lines: [`git: '${sub}' is not a git command. See 'help'.`] }
		}
	}

	requireInit() {
		if (!this.initialized) {
			return ['fatal: not a git repository (or any of the parent directories): .git']
		}
		return null
	}

	/** @returns {string[]} filenames listed in .gitignore, one per line, comments/blank lines skipped */
	getIgnoredFiles() {
		const content = this.workingFiles['.gitignore']
		if (!content) return []
		return content
			.split('\n')
			.map((line) => line.trim())
			.filter((line) => line && !line.startsWith('#'))
	}

	/**
	 * Whether a filename matches a .gitignore entry. Case-insensitive, matching
	 * the default (case-insensitive) filesystem behaviour on Windows and macOS.
	 */
	isIgnored(name) {
		const lower = name.toLowerCase()
		return this.getIgnoredFiles().some((pattern) => pattern.toLowerCase() === lower)
	}

	gitInit() {
		if (this.initialized) {
			return { ok: true, lines: ['Reinitialized existing Git repository in .git/'] }
		}
		this.initialized = true
		return { ok: true, lines: ['Initialized empty Git repository in C:/Users/student/project/.git/'] }
	}

	gitStatus() {
		const err = this.requireInit()
		if (err) return { ok: false, lines: err }

		if (this.conflict) {
			return {
				ok: true,
				lines: [
					`On branch ${this.currentBranch}`,
					'You have unmerged paths.',
					'  (fix conflicts and run "git commit")',
					'',
					'Unmerged paths:',
					`  both modified:   ${this.conflict.file}`,
				],
			}
		}

		const headSnap = this.getHeadSnapshot()
		const lines = [`On branch ${this.currentBranch}`]
		const staged = []
		const modified = []
		const untracked = []

		const allNames = new Set([
			...Object.keys(this.workingFiles),
			...Object.keys(this.index),
			...Object.keys(headSnap),
		])

		for (const name of allNames) {
			if (this.isIgnored(name)) continue
			const inWorking = name in this.workingFiles
			const inIndex = name in this.index
			const inHead = name in headSnap

			if (inIndex && this.index[name] !== (inHead ? headSnap[name] : undefined)) {
				staged.push(name)
			}
			if (inWorking && inIndex && this.workingFiles[name] !== this.index[name]) {
				modified.push(name)
			}
			if (inWorking && !inIndex && !inHead) {
				untracked.push(name)
			}
			if (inWorking && !inIndex && inHead && this.workingFiles[name] !== headSnap[name]) {
				modified.push(name)
			}
		}

		if (staged.length === 0 && modified.length === 0 && untracked.length === 0) {
			lines.push('nothing to commit, working tree clean')
			return { ok: true, lines }
		}

		if (staged.length) {
			lines.push('Changes to be committed:')
			staged.sort().forEach((n) => lines.push(`  new file/modified:   ${n}`))
			lines.push('')
		}
		if (modified.length) {
			lines.push('Changes not staged for commit:');
			[...new Set(modified)].sort().forEach((n) => lines.push(`  modified:   ${n}`))
			lines.push('')
		}
		if (untracked.length) {
			lines.push('Untracked files:')
			untracked.sort().forEach((n) => lines.push(`  ${n}`))
		}
		return { ok: true, lines }
	}

	gitAdd(args) {
		const err = this.requireInit()
		if (err) return { ok: false, lines: err }
		if (args.length === 0) return { ok: false, lines: ['Nothing specified, nothing added.'] }

		if (args[0] === '.') {
			for (const name of Object.keys(this.workingFiles)) {
				if (this.isIgnored(name)) continue
				this.index[name] = this.workingFiles[name]
			}
			return { ok: true, lines: [] }
		}

		for (const name of args) {
			if (!(name in this.workingFiles)) {
				return { ok: false, lines: [`fatal: pathspec '${name}' did not match any files`] }
			}
			this.index[name] = this.workingFiles[name]
		}
		return { ok: true, lines: [] }
	}

	gitCommit(args) {
		const err = this.requireInit()
		if (err) return { ok: false, lines: err }

		const mIndex = args.indexOf('-m')
		const message = mIndex !== -1 ? args[mIndex + 1] : null
		if (!message) {
			return { ok: false, lines: ['error: commit message required. Use: git commit -m "message"'] }
		}

		if (this.conflict) {
			// resolving a conflicted merge: the working copy of the conflicted file
			// must have been staged (edited + `git add`) before it can be committed.
			if (!(this.conflict.file in this.index) || this.index[this.conflict.file].includes('<<<<<<<')) {
				return {
					ok: false,
					lines: [`error: '${this.conflict.file}' still has unresolved conflict markers. Fix it, then git add it.`],
				}
			}
			const parent = this.branches[this.currentBranch]
			const snapshot = { ...this.getHeadSnapshot(), ...this.index }
			const hash = makeHash()
			this.commits.push({ hash, message, parent, snapshot })
			this.branches[this.currentBranch] = hash
			this.conflict = null
			this.mergeSourceBranch = null
			return { ok: true, lines: [`[${this.currentBranch} ${hash}] ${message} (merge commit)`] }
		}

		if (Object.keys(this.index).length === 0) {
			return { ok: false, lines: ['nothing to commit, working tree clean'] }
		}

		const headSnap = this.getHeadSnapshot()
		const changed = Object.keys(this.index).some((k) => this.index[k] !== headSnap[k])
		if (!changed) {
			return { ok: false, lines: ['nothing to commit, working tree clean'] }
		}

		const parent = this.branches[this.currentBranch]
		const snapshot = { ...headSnap, ...this.index }
		const hash = makeHash()
		this.commits.push({ hash, message, parent, snapshot })
		this.branches[this.currentBranch] = hash
		const fileCount = Object.keys(this.index).length
		this.index = {}
		return {
			ok: true,
			lines: [`[${this.currentBranch} ${hash.slice(0, 7)}] ${message}`, ` ${fileCount} file(s) changed`],
		}
	}

	gitLog(args) {
		const err = this.requireInit()
		if (err) return { ok: false, lines: err }

		const oneline = args.includes('--oneline')
		const chain = []
		let hash = this.branches[this.currentBranch]
		while (hash) {
			const commit = this.commits.find((c) => c.hash === hash)
			if (!commit) break
			chain.push(commit)
			hash = commit.parent
		}
		if (chain.length === 0) return { ok: true, lines: ['fatal: your current branch does not have any commits yet'] }

		const lines = []
		for (const commit of chain) {
			if (oneline) {
				lines.push(`${commit.hash.slice(0, 7)} ${commit.message}`)
			} else {
				lines.push(`commit ${commit.hash}`)
				lines.push(`    ${commit.message}`)
				lines.push('')
			}
		}
		return { ok: true, lines }
	}

	gitBranch(args) {
		const err = this.requireInit()
		if (err) return { ok: false, lines: err }

		if (args.length === 0) {
			return {
				ok: true,
				lines: Object.keys(this.branches)
					.sort()
					.map((name) => (name === this.currentBranch ? `* ${name}` : `  ${name}`)),
			}
		}
		const name = args[0]
		if (this.branches[name] !== undefined) {
			return { ok: false, lines: [`fatal: a branch named '${name}' already exists`] }
		}
		this.branches[name] = this.branches[this.currentBranch]
		return { ok: true, lines: [] }
	}

	switchTo(name, create) {
		const err = this.requireInit()
		if (err) return { ok: false, lines: err }

		if (create) {
			if (this.branches[name] !== undefined) {
				return { ok: false, lines: [`fatal: a branch named '${name}' already exists`] }
			}
			this.branches[name] = this.branches[this.currentBranch]
		} else if (this.branches[name] === undefined) {
			return { ok: false, lines: [`error: pathspec '${name}' did not match any branch known to git`] }
		}
		this.currentBranch = name
		this.workingFiles = { ...this.getHeadSnapshot() }
		this.index = {}
		return { ok: true, lines: [`Switched to ${create ? 'a new ' : ''}branch '${name}'`] }
	}

	gitCheckout(args) {
		if (args[0] === '-b') return this.switchTo(args[1], true)
		return this.switchTo(args[0], false)
	}

	gitSwitch(args) {
		if (args[0] === '-c') return this.switchTo(args[1], true)
		return this.switchTo(args[0], false)
	}

	gitMerge(args) {
		const err = this.requireInit()
		if (err) return { ok: false, lines: err }
		const sourceName = args[0]
		if (!sourceName) return { ok: false, lines: ['usage: git merge <branch>'] }
		if (this.branches[sourceName] === undefined) {
			return { ok: false, lines: [`merge: ${sourceName} - not something we can merge`] }
		}
		if (this.conflict) {
			return { ok: false, lines: ['error: you have not concluded your previous merge. Fix conflicts and commit.'] }
		}

		const targetHash = this.branches[this.currentBranch]
		const sourceHash = this.branches[sourceName]

		if (sourceHash === targetHash) {
			return { ok: true, lines: ['Already up to date.'] }
		}

		// Fast-forward: target branch has no commits the source doesn't already contain.
		let cursor = sourceHash
		let isDescendant = false
		while (cursor) {
			if (cursor === targetHash) {
				isDescendant = true
				break
			}
			const c = this.commits.find((x) => x.hash === cursor)
			cursor = c ? c.parent : null
		}
		if (isDescendant || targetHash === null) {
			this.branches[this.currentBranch] = sourceHash
			this.workingFiles = { ...this.getHeadSnapshot() }
			this.index = {}
			const source = this.commits.find((c) => c.hash === sourceHash)
			const files = source ? Object.keys(source.snapshot) : []
			return {
				ok: true,
				lines: ['Updating ' + (targetHash ? targetHash.slice(0, 7) : '0000000') + '..' + sourceHash.slice(0, 7), 'Fast-forward', ...files.map((f) => ` ${f} | updated`)],
			}
		}

		// Three-way merge: find common ancestor snapshot (simplified: the target's own HEAD snapshot before divergence).
		const targetCommit = this.commits.find((c) => c.hash === targetHash)
		const sourceCommit = this.commits.find((c) => c.hash === sourceHash)
		const ancestorSnapshot = this.findCommonAncestorSnapshot(targetHash, sourceHash)

		const mergedSnapshot = { ...targetCommit.snapshot }
		const conflictFiles = []

		for (const file of Object.keys(sourceCommit.snapshot)) {
			const theirs = sourceCommit.snapshot[file]
			const ours = targetCommit.snapshot[file]
			const base = ancestorSnapshot[file]

			if (ours === theirs) continue
			if (ours === base) {
				mergedSnapshot[file] = theirs // only they changed it
			} else if (theirs === base) {
				// only we changed it - keep ours
			} else {
				conflictFiles.push(file)
			}
		}

		if (conflictFiles.length > 0) {
			const file = conflictFiles[0]
			const ours = targetCommit.snapshot[file] || ''
			const theirs = sourceCommit.snapshot[file] || ''
			this.conflict = { file, ours, theirs }
			this.mergeSourceBranch = sourceName
			const markedContent = `<<<<<<< HEAD\n${ours}\n=======\n${theirs}\n>>>>>>> ${sourceName}\n`
			this.workingFiles[file] = markedContent
			return {
				ok: false,
				lines: [
					`Auto-merging ${file}`,
					`CONFLICT (content): Merge conflict in ${file}`,
					'Automatic merge failed; fix conflicts and then commit the result.',
				],
			}
		}

		const parent = targetHash
		const hash = makeHash()
		this.commits.push({ hash, message: `Merge branch '${sourceName}' into ${this.currentBranch}`, parent, snapshot: mergedSnapshot })
		this.branches[this.currentBranch] = hash
		this.workingFiles = { ...mergedSnapshot }
		this.index = {}
		return { ok: true, lines: ['Merge made by the recursive strategy.'] }
	}

	/**
	 * Very simplified common-ancestor lookup: walks back from the target commit
	 * until it finds a commit that is also an ancestor of the source commit.
	 */
	findCommonAncestorSnapshot(hashA, hashB) {
		const ancestorsOfB = new Set()
		let cursor = hashB
		while (cursor) {
			ancestorsOfB.add(cursor)
			const c = this.commits.find((x) => x.hash === cursor)
			cursor = c ? c.parent : null
		}
		cursor = hashA
		while (cursor) {
			if (ancestorsOfB.has(cursor)) {
				const c = this.commits.find((x) => x.hash === cursor)
				return c ? c.snapshot : {}
			}
			const c = this.commits.find((x) => x.hash === cursor)
			cursor = c ? c.parent : null
		}
		return {}
	}

	gitRemote(args) {
		const err = this.requireInit()
		if (err) return { ok: false, lines: err }

		if (args[0] === 'add' && args[1] === 'origin' && args[2]) {
			this.remote = { url: args[2], branches: {}, commits: [] }
			return { ok: true, lines: [] }
		}
		if (args[0] === '-v') {
			if (!this.remote) return { ok: true, lines: [] }
			return {
				ok: true,
				lines: [`origin  ${this.remote.url} (fetch)`, `origin  ${this.remote.url} (push)`],
			}
		}
		return { ok: false, lines: ['usage: git remote add origin <url>  |  git remote -v'] }
	}

	gitPush(args) {
		const err = this.requireInit()
		if (err) return { ok: false, lines: err }
		if (!this.remote) {
			return { ok: false, lines: ["fatal: No configured push destination. Use 'git remote add origin <url>' first."] }
		}
		this.remote.branches[this.currentBranch] = this.branches[this.currentBranch]
		this.remote.commits = [...this.commits]
		const setUpstream = args.includes('-u')
		const lines = [
			`Enumerating objects: done.`,
			`To ${this.remote.url}`,
			` * [new branch]      ${this.currentBranch} -> ${this.currentBranch}`,
		]
		if (setUpstream) lines.push(`branch '${this.currentBranch}' set up to track 'origin/${this.currentBranch}'.`)
		return { ok: true, lines }
	}

	gitPull(args) {
		const err = this.requireInit()
		if (err) return { ok: false, lines: err }
		if (!this.remote) {
			return { ok: false, lines: ["fatal: No configured remote to pull from. Use 'git remote add origin <url>' first."] }
		}
		const remoteHash = this.remote.branches[this.currentBranch]
		if (!remoteHash || remoteHash === this.branches[this.currentBranch]) {
			return { ok: true, lines: ['Already up to date.'] }
		}
		this.branches[this.currentBranch] = remoteHash
		for (const c of this.remote.commits) {
			if (!this.commits.find((existing) => existing.hash === c.hash)) this.commits.push(c)
		}
		this.workingFiles = { ...this.getHeadSnapshot() }
		this.index = {}
		return { ok: true, lines: ['Updating...', 'Fast-forward'] }
	}
}
