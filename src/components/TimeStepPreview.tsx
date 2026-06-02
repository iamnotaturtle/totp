import { useTotp } from '../context/TotpContext'
import { createTotp, formatCode, generateCode } from '../lib/totp'
import { getEffectiveServerConfig } from '../types/account'

export function TimeStepPreview() {
  const {
    selectedServerId,
    serverCredentials,
    allowClockSkew,
    serverClockOffsetSec,
    tick,
  } = useTotp()

  void tick

  const credential = serverCredentials.find((c) => c.id === selectedServerId)
  if (!credential) return null

  const serverConfig = getEffectiveServerConfig(credential)
  const serverTs = Date.now() + serverClockOffsetSec * 1000
  const period = serverConfig.period
  const window = allowClockSkew ? 1 : 0

  let totp: ReturnType<typeof createTotp>
  try {
    totp = createTotp(serverConfig)
  } catch {
    return null
  }

  const currentStep = Math.floor(serverTs / 1000 / period)
  const steps = [-1, 0, 1] as const

  return (
    <div className="time-step-preview">
      <h3>Time-step preview (server)</h3>
      <div className="time-step-grid">
        {steps.map((offset) => {
          const step = currentStep + offset
          const ts = step * period * 1000
          const code = generateCode(totp, ts)
          const inWindow = Math.abs(offset) <= window
          return (
            <div
              key={offset}
              className={`time-step-card ${offset === 0 ? 'time-step-card--current' : ''} ${inWindow ? 'time-step-card--in-window' : ''}`}
            >
              <div className="time-step-card__label">
                {offset === 0 ? 'Current (T)' : offset < 0 ? 'Previous (T−1)' : 'Next (T+1)'}
              </div>
              <div className="time-step-card__step mono">step {step}</div>
              <div className="time-step-card__code mono">{formatCode(code)}</div>
              {inWindow && <div className="time-step-card__badge">In window</div>}
            </div>
          )
        })}
      </div>
    </div>
  )
}
