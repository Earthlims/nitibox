import { useEffect, useState } from 'react'
import { ref, onValue } from 'firebase/database'
import { db } from '../firebase'

const MAX_HISTORY = 50

export function useSensorData() {
  const [current, setCurrent] = useState(null)
  const [history, setHistory] = useState([])
  const [connected, setConnected] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    const sensorRef = ref(db, 'room/sensor')

    const unsubscribe = onValue(
      sensorRef,
      (snapshot) => {
        const data = snapshot.val()
        if (data) {
          setCurrent(data)
          setConnected(true)
          setError(null)

          setHistory((prev) => {
            const entry = {
              soundValue: data.soundValue ?? 0,
              lightValue: data.lightValue ?? 0,
              presence: data.presence ?? false,
              loudSound: data.loudSound ?? false,
              movingTarget: data.movingTarget ?? false,
              status: data.status ?? 'Available',
              timestamp: data.timestamp ?? Date.now(),
            }
            const updated = [...prev, entry]
            return updated.slice(-MAX_HISTORY)
          })
        }
      },
      (err) => {
        setConnected(false)
        setError(err.message)
      }
    )

    return () => unsubscribe()
  }, [])

  return { current, history, connected, error }
}
