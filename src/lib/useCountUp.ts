import { useEffect, useRef, useState } from 'react'

export function useCountUp(target: number, duration = 600) {
  const [value, setValue] = useState(target)
  const previous = useRef<number>(target)
  const frame = useRef<number | undefined>(undefined)

  useEffect(() => {
    const start = previous.current
    const change = target - start
    if (change === 0) return

    const startTime = performance.now()

    const step = (now: number) => {
      const elapsed = now - startTime
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setValue(Math.round(start + change * eased))

      if (progress < 1) {
        frame.current = requestAnimationFrame(step)
      } else {
        previous.current = target
      }
    }

    frame.current = requestAnimationFrame(step)
    return () => {
      if (frame.current) cancelAnimationFrame(frame.current)
    }
  }, [target, duration])

  return value
}