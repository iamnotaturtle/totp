interface CountdownBarProps {
  progress: number
  accent?: 'client' | 'server'
}

export function CountdownBar({ progress, accent = 'client' }: CountdownBarProps) {
  const clamped = Math.max(0, Math.min(1, progress))

  return (
    <div className={`countdown-bar countdown-bar--${accent}`}>
      <div
        className="countdown-bar__fill"
        style={{ width: `${clamped * 100}%` }}
      />
    </div>
  )
}
