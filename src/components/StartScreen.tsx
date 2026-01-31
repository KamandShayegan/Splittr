type Props = { onStart: () => void }

export function StartScreen({ onStart }: Props) {
  return (
    <div className="screen start-screen">
      <h1>Splittr</h1>
      <p className="tagline">Split the bill, no signal needed.</p>
      <button type="button" className="btn btn-primary btn-big" onClick={onStart} aria-label="Start a journey">
        +
      </button>
      <span className="btn-label">Start a journey</span>
    </div>
  )
}
