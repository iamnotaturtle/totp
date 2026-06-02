import { useTotp } from '../context/TotpContext'

export function ServerClockOffset() {
  const { serverClockOffsetSec, setServerClockOffsetSec } = useTotp()

  return (
    <div className="clock-offset">
      <label className="field field--full">
        <span>
          Server clock offset: {serverClockOffsetSec > 0 ? '+' : ''}
          {serverClockOffsetSec}s
        </span>
        <input
          type="range"
          min={-120}
          max={120}
          step={1}
          value={serverClockOffsetSec}
          onChange={(e) => setServerClockOffsetSec(parseInt(e.target.value, 10))}
        />
      </label>
      <p className="field-hint">
        Simulates clock drift between server and client. Compare with the clock
        skew window toggle — window accepts adjacent steps; offset shifts the
        server&apos;s idea of &quot;now&quot;.
      </p>
    </div>
  )
}
