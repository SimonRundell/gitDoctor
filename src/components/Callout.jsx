import { useState } from 'react'

/**
 * A pop-up teaching callout that overlaps a corner of the terminal window.
 * Can be dismissed early by the student. The parent remounts this component
 * (via a `key` tied to the current step) whenever the step changes, so a
 * freshly re-appeared callout always starts undismissed.
 *
 * @param {object} props
 * @param {string} props.text
 * @param {'top-left'|'top-right'|'bottom-left'|'bottom-right'} props.position
 */
function Callout({ text, position }) {
	const [dismissed, setDismissed] = useState(false)

	if (!text || dismissed) return null

	return (
		<div className={`callout callout-${position}`}>
			<button className="callout-close" aria-label="Dismiss note" onClick={() => setDismissed(true)}>
				×
			</button>
			<p>{text}</p>
		</div>
	)
}

export default Callout
