import { useEffect, useMemo, useRef, useState } from 'react'

/**
 * Simulated terminal window. Renders a scrolling transcript of commands and
 * their output, plus a live input line. In walkthrough mode it also shows
 * the instruction for the current step above the prompt. Up/Down arrow keys
 * recall previously entered commands, matching bash/PowerShell behaviour.
 *
 * @param {object} props
 * @param {Array<{type:string,text:string}>} props.history - transcript lines to render
 * @param {(command:string)=>void} props.onSubmit - called when the student presses Enter
 * @param {string} [props.instruction] - "do this" hint shown above the input (walkthrough mode)
 * @param {boolean} [props.locked] - disables input, e.g. right after a correct answer
 */
function Terminal({ history, onSubmit, instruction, locked }) {
	const [value, setValue] = useState('')
	const scrollRef = useRef(null)
	const inputRef = useRef(null)

	// Position within pastCommands while recalling with Up/Down; null means
	// "not currently recalling" (the student is editing a fresh line).
	const historyPosRef = useRef(null)
	const draftRef = useRef('')

	const pastCommands = useMemo(() => history.filter((line) => line.type === 'input').map((line) => line.text), [history])

	useEffect(() => {
		if (scrollRef.current) {
			scrollRef.current.scrollTop = scrollRef.current.scrollHeight
		}
	}, [history])

	useEffect(() => {
		inputRef.current?.focus()
	}, [locked])

	function handleSubmit(e) {
		e.preventDefault()
		if (locked) return
		const command = value
		setValue('')
		historyPosRef.current = null
		draftRef.current = ''
		onSubmit(command)
	}

	function recallCommand(direction) {
		if (pastCommands.length === 0) return

		if (direction === 'up') {
			if (historyPosRef.current === null) {
				draftRef.current = value
				historyPosRef.current = pastCommands.length - 1
			} else if (historyPosRef.current > 0) {
				historyPosRef.current -= 1
			}
			setValue(pastCommands[historyPosRef.current])
		} else {
			if (historyPosRef.current === null) return
			if (historyPosRef.current < pastCommands.length - 1) {
				historyPosRef.current += 1
				setValue(pastCommands[historyPosRef.current])
			} else {
				historyPosRef.current = null
				setValue(draftRef.current)
			}
		}
	}

	function handleKeyDown(e) {
		if (e.key === 'ArrowUp') {
			e.preventDefault()
			recallCommand('up')
		} else if (e.key === 'ArrowDown') {
			e.preventDefault()
			recallCommand('down')
		}
	}

	return (
		<div className="terminal" onClick={() => inputRef.current?.focus()}>
			<div className="terminal-titlebar">
				<span className="terminal-dot dot-red" />
				<span className="terminal-dot dot-yellow" />
				<span className="terminal-dot dot-green" />
				<span className="terminal-titletext">student@gitdoctor: ~/project</span>
			</div>

			<div className="terminal-body" ref={scrollRef}>
				{history.map((line) => (
					<div key={line.id} className={`term-line term-${line.type}`}>
						{line.type === 'input' ? (
							<>
								<span className="prompt">student@gitdoctor:~/project$</span> {line.text}
							</>
						) : (
							line.text
						)}
					</div>
				))}

				{instruction && <div className="term-instruction">➜ {instruction}</div>}

				<form className="term-line term-input-row" onSubmit={handleSubmit}>
					<span className="prompt">student@gitdoctor:~/project$</span>
					<input
						ref={inputRef}
						className="term-input"
						type="text"
						value={value}
						disabled={locked}
						onChange={(e) => setValue(e.target.value)}
						onKeyDown={handleKeyDown}
						spellCheck={false}
						autoComplete="off"
						aria-label="Terminal command input"
					/>
					<button type="submit" className="term-run-button" disabled={locked}>
						Run
					</button>
				</form>
			</div>
		</div>
	)
}

export default Terminal
