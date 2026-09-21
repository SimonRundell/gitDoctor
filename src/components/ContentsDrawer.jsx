import { commandCheatSheet } from '../data/lessons'

/**
 * Right-hand slide-out drawer: a table of contents for every lesson, plus
 * the fuller notes and examples for whichever lesson is currently selected.
 * Browsing the drawer never affects the student's progress in the terminal.
 *
 * @param {object} props
 * @param {Array} props.lessons
 * @param {number} props.activeLessonIndex - lesson the student is actually on
 * @param {string} props.viewedLessonId - lesson currently displayed in the drawer
 * @param {(id:string)=>void} props.onSelectLesson
 * @param {boolean} props.open
 * @param {()=>void} props.onToggle
 * @param {string} props.mode
 */
function ContentsDrawer({ lessons, activeLessonIndex, viewedLessonId, onSelectLesson, open, onToggle, mode }) {
	const viewedLesson = lessons.find((l) => l.id === viewedLessonId) || lessons[0]
	const isBrowsingAway = mode === 'walkthrough' && viewedLessonId !== lessons[activeLessonIndex].id

	return (
		<aside className={`drawer ${open ? 'drawer-open' : 'drawer-closed'}`}>
			<button className="drawer-toggle" onClick={onToggle} aria-label={open ? 'Close contents drawer' : 'Open contents drawer'}>
				{open ? '»' : '«'}
			</button>

			{open && (
				<div className="drawer-inner">
					<h2>Contents</h2>
					<ol className="lesson-list">
						{lessons.map((lesson, i) => {
							const status = i < activeLessonIndex ? 'done' : i === activeLessonIndex ? 'current' : 'upcoming'
							return (
								<li key={lesson.id}>
									<button
										className={`lesson-link status-${status} ${lesson.id === viewedLessonId ? 'viewing' : ''}`}
										onClick={() => onSelectLesson(lesson.id)}
									>
										{status === 'done' ? '✓ ' : status === 'current' ? '➜ ' : ''}
										{lesson.title}
									</button>
								</li>
							)
						})}
					</ol>

					{mode === 'sandbox' && (
						<>
							<h2>Command cheat sheet</h2>
							<table className="cheat-sheet">
								<tbody>
									{commandCheatSheet.map((row) => (
										<tr key={row.command}>
											<td className="cheat-command">{row.command}</td>
											<td>{row.description}</td>
										</tr>
									))}
								</tbody>
							</table>
						</>
					)}

					<h2>Notes: {viewedLesson.title}</h2>
					{isBrowsingAway && (
						<button className="back-to-current" onClick={() => onSelectLesson(lessons[activeLessonIndex].id)}>
							← Back to my current step
						</button>
					)}
					<p className="lesson-intro">{viewedLesson.intro}</p>
					{viewedLesson.steps.map((step) =>
						step.notes ? (
							<div className="note-block" key={step.instruction}>
								<p className="note-instruction">{step.instruction}</p>
								{step.notes.split('\n').map((para, i) => (
									<p key={i}>{para}</p>
								))}
							</div>
						) : null
					)}
				</div>
			)}
		</aside>
	)
}

export default ContentsDrawer
