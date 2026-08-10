import { useCountUp } from '../lib/useCountUp'

interface AnimatedNumberProps {
  value: number
  suffix?: string
  className?: string
}

export default function AnimatedNumber({ value, suffix = '', className = '' }: AnimatedNumberProps) {
  const animated = useCountUp(value)
  return (
    <span className={`tabular-nums ${className}`}>
      {animated}
      {suffix}
    </span>
  )
}