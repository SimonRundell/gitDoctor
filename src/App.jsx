import { useEffect, useMemo, useRef, useState } from 'react'
import Header from './components/Header'
import Terminal from './components/Terminal'
import Callout from './components/Callout'
import ContentsDrawer from './components/ContentsDrawer'
import CMFloatAd from './components/cmFloatAd'
import { lessons } from './data/lessons'
import { GitEngine } from './engine/gitEngine'

/** Collapses repeated whitespace so small typos in spacing do not block progress. */
function normalize(command) {
	return command.trim().replace(/\s+/g, ' ')
}

/**
 * Lowercases only the text inside "double quotes" (commit messages, echo
 * content), leaving command names, flags, branch names and filenames as-is.
 * @param {string} command
 */
function lowercaseQuotedText(command) {
	return command.replace(/"([^"]*)"/g, (_, inner) => `"${inner.toLowerCase()}"`)
}

/**
 * Whether a typed command satisfies a walkthrough step. Free text inside
 * quotes (a commit message, say) is matched case-insensitively so wording
 * doesn't trip students up, while the surrounding command, flags, branch
 * names and filenames still have to match exactly - getting those wrong in
 * a way the engine wouldn't accept should still be caught here. A step can
 * instead supply expectedPattern for commands with a student-chosen part
 * (a GitHub username, say) that cannot be listed exhaustively.
 * @param {object} step
 * @param {string} normalizedLine
 * @returns {boolean}
 */
function stepMatches(step, normalizedLine) {
	if (step.expectedPattern) return step.expectedPattern.test(normalizedLine)
	const candidate = lowercaseQuotedText(normalizedLine)
	return step.expectedCommands.some((c) => lowercaseQuotedText(normalize(c)) === candidate)
}

function welcomeLines() {
	return [
		{ id: 'welcome-1', type: 'output', text: 'Welcome to Git Doctor.' },
		{ id: 'welcome-2', type: 'output', text: 'This is a simulated terminal - nothing you type here touches your real computer.' },
		{ id: 'welcome-3', type: 'output', text: '' },
	]
}

/** Reads a previously saved theme choice, falling back to the OS/browser preference. */
function getInitialTheme() {
	try {
		const saved = localStorage.getItem('gitdoctor-theme')
		if (saved === 'light' || saved === 'dark') return saved
	} catch {
		// storage unavailable (private browsing, locked-down school network) - fall through
	}
	return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function App() {
	const engineRef = useRef(null)
	if (engineRef.current === null) engineRef.current = new GitEngine()
	const [history, setHistory] = useState(welcomeLines)
	const [mode, setMode] = useState('walkthrough')
	const [lessonIndex, setLessonIndex] = useState(0)
	const [stepIndex, setStepIndex] = useState(0)
	const [wrongAttempts, setWrongAttempts] = useState(0)
	const [locked, setLocked] = useState(false)
	const [drawerOpen, setDrawerOpen] = useState(true)
	const [theme, setTheme] = useState(getInitialTheme)

	useEffect(() => {
		document.documentElement.setAttribute('data-theme', theme)
		try {
			localStorage.setItem('gitdoctor-theme', theme)
		} catch {
			// ignore - theme just will not persist across visits
		}
	}, [theme])
	const [viewedLessonId, setViewedLessonId] = useState(lessons[0].id)
	const nextLineId = useRef(welcomeLines().length)

	const currentLesson = lessons[lessonIndex]
	const currentStep = currentLesson?.steps[stepIndex]

	const calloutText = mode === 'walkthrough' && currentStep ? currentStep.calloutText : ''
	const calloutPosition = mode === 'walkthrough' && currentStep ? currentStep.calloutPosition : 'top-right'

	const instruction = useMemo(() => {
		if (mode === 'sandbox') return ''
		if (!currentStep) return ''
		if (wrongAttempts >= 2 && currentStep.expectedCommands) {
			return `${currentStep.instruction}  (hint: type exactly "${currentStep.expectedCommands[0]}")`
		}
		return currentStep.instruction
	}, [mode, currentStep, wrongAttempts])

	function appendLines(lines) {
		if (lines.length === 0) return
		const withIds = lines.map((line) => ({ ...line, id: `line-${nextLineId.current++}` }))
		setHistory((h) => [...h, ...withIds])
	}

	function advanceStep() {
		const isLastStepOfLesson = stepIndex >= currentLesson.steps.length - 1
		const isLastLesson = lessonIndex >= lessons.length - 1

		if (!isLastStepOfLesson) {
			setStepIndex((s) => s + 1)
			return
		}
		if (!isLastLesson) {
			setLessonIndex((l) => l + 1)
			setStepIndex(0)
			setViewedLessonId(lessons[lessonIndex + 1].id)
			return
		}
		// walkthrough complete
		setMode('sandbox')
		appendLines([
			{ type: 'output', text: '' },
			{ type: 'output', text: 'Walkthrough complete! You now know the core Git workflow.' },
			{ type: 'output', text: 'This terminal is now a free sandbox - try anything from the cheat sheet on the right.' },
		])
	}

	function handleWalkthroughSubmit(raw) {
		const line = normalize(raw)
		appendLines([{ type: 'input', text: raw }])

		if (!stepMatches(currentStep, line)) {
			setWrongAttempts((a) => a + 1)
			appendLines([{ type: 'error', text: `bash: that did not match the expected command. Check the instruction above and try again.` }])
			return
		}

		setWrongAttempts(0)
		const result = engineRef.current.run(line)
		appendLines(result.lines.map((text) => ({ type: result.ok ? 'output' : 'error', text })))

		if (result.clear) {
			setHistory([])
			return
		}

		// Give the student a beat to read the output before the next instruction appears.
		setLocked(true)
		setTimeout(() => {
			setLocked(false)
			advanceStep()
		}, 250)
	}

	function handleSandboxSubmit(raw) {
		appendLines([{ type: 'input', text: raw }])
		const result = engineRef.current.run(raw)
		if (result.clear) {
			setHistory([])
			return
		}
		appendLines(result.lines.map((text) => ({ type: result.ok ? 'output' : 'error', text })))
	}

	function handleSubmit(raw) {
		if (mode === 'walkthrough') handleWalkthroughSubmit(raw)
		else handleSandboxSubmit(raw)
	}

	function handleReset() {
		if (!window.confirm('Reset the whole walkthrough and sandbox back to the start?')) return
		engineRef.current.reset()
		setHistory(welcomeLines())
		setMode('walkthrough')
		setLessonIndex(0)
		setStepIndex(0)
		setWrongAttempts(0)
		setViewedLessonId(lessons[0].id)
	}

	function handleSkipToSandbox() {
		if (!window.confirm('Skip the rest of the walkthrough and jump straight to free practice?')) return
		setMode('sandbox')
		appendLines([{ type: 'output', text: '' }, { type: 'output', text: 'Sandbox mode - try anything from the cheat sheet on the right.' }])
	}

	return (
		<div className="app-shell">
			<Header
				mode={mode}
				lessonIndex={lessonIndex}
				totalLessons={lessons.length}
				lessonTitle={currentLesson?.title ?? ''}
				onSkipToSandbox={handleSkipToSandbox}
				onReset={handleReset}
				theme={theme}
				onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
			/>

			<div className="app-main">
				<div className="stage">
					<div className="terminal-wrap">
						<Terminal history={history} onSubmit={handleSubmit} instruction={instruction} locked={locked} />
						{mode === 'walkthrough' && (
							<Callout key={`${lessonIndex}-${stepIndex}`} text={calloutText} position={calloutPosition} />
						)}
					</div>
				</div>

				<ContentsDrawer
					lessons={lessons}
					activeLessonIndex={lessonIndex}
					viewedLessonId={viewedLessonId}
					onSelectLesson={setViewedLessonId}
					open={drawerOpen}
					onToggle={() => setDrawerOpen((o) => !o)}
					mode={mode}
				/>
			</div>

			<CMFloatAd
				color={theme === 'dark' ? '#ececec' : '#334155'}
				bgColor={theme === 'dark' ? '#1d2024' : '#f8fafc'}
			/>
		</div>
	)
}

export default App
