/**
 * Top banner: title, progress indicator, mode switch and reset control.
 *
 * @param {object} props
 * @param {string} props.mode - 'walkthrough' | 'sandbox'
 * @param {number} props.lessonIndex
 * @param {number} props.totalLessons
 * @param {string} props.lessonTitle
 * @param {()=>void} props.onSkipToSandbox
 * @param {()=>void} props.onReset
 * @param {string} props.theme - 'light' | 'dark'
 * @param {()=>void} props.onToggleTheme
 */
function Header({ mode, lessonIndex, totalLessons, lessonTitle, onSkipToSandbox, onReset, theme, onToggleTheme }) {
	return (
		<header className="app-header">
			<div className="brand">
				<img className="brand-logo" src="/gitDoctor.png" alt="" />
				<div>
					<h1>Git Doctor</h1>
					<p>An introduction to Git, one command at a time</p>
				</div>
			</div>

			<div className="progress-block">
				{mode === 'walkthrough' ? (
					<span className="progress-text">
						Lesson {lessonIndex + 1} of {totalLessons}: {lessonTitle}
					</span>
				) : (
					<span className="progress-text">Sandbox — free practice</span>
				)}
			</div>

			<div className="header-actions">
				{mode === 'walkthrough' && (
					<button className="ghost-button" onClick={onSkipToSandbox}>
						Skip to sandbox
					</button>
				)}
				<button className="ghost-button" onClick={onReset}>
					Reset
				</button>
				<button className="ghost-button" onClick={onToggleTheme}>
					{theme === 'light' ? 'Dark mode' : 'Light mode'}
				</button>
			</div>
		</header>
	)
}

export default Header
