import { useState, useEffect } from 'react'
import { useStore } from './useStore'
import { StartScreen } from './components/StartScreen'
import { CreateTripFlow } from './components/CreateTripFlow'
import { TripScreen } from './components/TripScreen'
import { TripHistory } from './components/TripHistory'

function App() {
  const store = useStore()
  const { trip, history, createTrip } = store
  const [creating, setCreating] = useState(false)
  const [showHistory, setShowHistory] = useState(false)

  const showingTripScreen = Boolean(trip && !creating)
  useEffect(() => {
    if (showingTripScreen) {
      document.documentElement.classList.add('trip-screen-active')
      document.body.classList.add('trip-screen-active')
      return () => {
        document.documentElement.classList.remove('trip-screen-active')
        document.body.classList.remove('trip-screen-active')
      }
    }
  }, [showingTripScreen])

  if (trip && !creating) {
    return <TripScreen trip={trip} store={store} />
  }

  if (creating) {
    return (
      <CreateTripFlow
        onDone={(people) => {
          createTrip(people)
          setCreating(false)
        }}
      />
    )
  }

  return (
    <>
      <StartScreen onStart={() => setCreating(true)} />
      <button
        type="button"
        className="btn btn-secondary btn-history"
        onClick={() => setShowHistory(true)}
      >
        Trip history
      </button>
      {showHistory && (
        <TripHistory history={history} onClose={() => setShowHistory(false)} />
      )}
    </>
  )
}

export default App
