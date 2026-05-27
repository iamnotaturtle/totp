import { formatCode, getProgress, getRemainingMs } from '../lib/totp'
import { useTotp } from '../context/TotpContext'
import { CountdownBar } from './CountdownBar'

export function CodeCard() {
  const { config, totp, currentCode, tick } = useTotp()

  if (!totp) return null

  // tick drives re-renders for smooth countdown
  void tick

  const progress = getProgress(totp)
  const remainingSec = Math.ceil(getRemainingMs(totp) / 1000)
  return (
    <div className="code-card">
      <div className="code-card__header">
        <div className="code-card__avatar" aria-hidden>
          {config.issuer ? config.issuer.charAt(0).toUpperCase() : '?'}
        </div>
        <div>
          <div className="code-card__issuer">
            {config.issuer || 'Issuer'}
          </div>
          <div className="code-card__label">{config.label}</div>
        </div>
      </div>
      <div className="code-card__code" aria-live="polite" aria-atomic="true">
        {formatCode(currentCode)}
      </div>
      <div className="code-card__meta">
        <span>{remainingSec}s until refresh</span>
        <CopyCodeButton code={currentCode} />
      </div>
      <CountdownBar progress={progress} accent="client" />
    </div>
  )
}

function CopyCodeButton({ code }: { code: string }) {
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code)
    } catch {
      /* ignore */
    }
  }

  return (
    <button type="button" className="btn-text" onClick={handleCopy}>
      Copy code
    </button>
  )
}
