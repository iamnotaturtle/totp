import type { TotpConfig } from '../lib/otpUri'
import { createTotp, formatCode, generateCode, getProgress, getRemainingMs } from '../lib/totp'
import { useTotp } from '../context/TotpContext'
import { CountdownBar } from './CountdownBar'

interface CodeCardProps {
  config: TotpConfig
  selected: boolean
  onSelect: () => void
  onRemove: () => void
}

export function CodeCard({
  config,
  selected,
  onSelect,
  onRemove,
}: CodeCardProps) {
  const { tick } = useTotp()
  void tick

  let totp: ReturnType<typeof createTotp>
  try {
    totp = createTotp(config)
  } catch {
    return null
  }

  const currentCode = generateCode(totp)
  const progress = getProgress(totp)
  const remainingSec = Math.ceil(getRemainingMs(totp) / 1000)

  return (
    <div
      className={`code-card ${selected ? 'code-card--selected' : ''}`}
      onClick={onSelect}
      onKeyDown={(e) => e.key === 'Enter' && onSelect()}
      role="button"
      tabIndex={0}
    >
      <div className="code-card__header">
        <div className="code-card__avatar" aria-hidden>
          {config.issuer ? config.issuer.charAt(0).toUpperCase() : '?'}
        </div>
        <div className="code-card__titles">
          <div className="code-card__issuer">{config.issuer || 'Issuer'}</div>
          <div className="code-card__label">{config.label}</div>
        </div>
        <button
          type="button"
          className="code-card__remove"
          onClick={(e) => {
            e.stopPropagation()
            onRemove()
          }}
          aria-label={`Remove ${config.label}`}
        >
          ×
        </button>
      </div>
      <div className="code-card__code" aria-live="polite" aria-atomic="true">
        {formatCode(currentCode)}
      </div>
      <div className="code-card__meta">
        <span>{remainingSec}s until refresh</span>
        <CopyCodeButton code={currentCode} />
      </div>
      <CountdownBar progress={progress} accent="client" />
      {selected && <div className="code-card__selected-badge">Selected</div>}
    </div>
  )
}

function CopyCodeButton({ code }: { code: string }) {
  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation()
    try {
      await navigator.clipboard.writeText(code)
    } catch {
      /* ignore */
    }
  }

  return (
    <button type="button" className="btn-text" onClick={handleCopy}>
      Copy
    </button>
  )
}
