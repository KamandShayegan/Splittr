import { useState } from 'react'

type Props = { onDone: (people: string[]) => void }

const MIN_PEOPLE = 2
const MAX_PEOPLE = 20

export function CreateTripFlow({ onDone }: Props) {
  const [step, setStep] = useState<'count' | 'names'>('count')
  const [count, setCount] = useState(3)
  const [names, setNames] = useState<string[]>(() => Array(3).fill(''))

  const goToNames = () => {
    setNames(Array(count).fill(''))
    setStep('names')
  }

  const updateName = (i: number, v: string) => {
    const next = [...names]
    next[i] = v.trim()
    setNames(next)
  }

  const submit = () => {
    const list = names.map((n) => n.trim()).filter(Boolean)
    if (list.length >= MIN_PEOPLE) onDone(list)
  }

  if (step === 'count') {
    return (
      <div className="screen create-flow">
        <h2>How many people?</h2>
        <div className="count-scroller">
          <button type="button" className="stepper" onClick={() => setCount((c) => Math.max(MIN_PEOPLE, c - 1))}>
            −
          </button>
          <span className="count-value">{count}</span>
          <button type="button" className="stepper" onClick={() => setCount((c) => Math.min(MAX_PEOPLE, c + 1))}>
            +
          </button>
        </div>
        <button type="button" className="btn btn-primary" onClick={goToNames}>
          Next
        </button>
      </div>
    )
  }

  return (
    <div className="screen create-flow">
      <h2>Names</h2>
      <p className="hint">Who&apos;s on this trip?</p>
      <div className="names-list">
        {names.map((name, i) => (
          <input
            key={i}
            type="text"
            placeholder={`Person ${i + 1}`}
            value={name}
            onChange={(e) => updateName(i, e.target.value)}
            autoFocus={i === 0}
            className="input"
          />
        ))}
      </div>
      <button
        type="button"
        className="btn btn-primary"
        onClick={submit}
        disabled={names.filter((n) => n.trim()).length < MIN_PEOPLE}
      >
        Start trip
      </button>
    </div>
  )
}
