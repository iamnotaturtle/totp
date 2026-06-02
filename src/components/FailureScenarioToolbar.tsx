import { useTotp } from '../context/TotpContext'
import {
  createTotp,
  flipOneDigit,
  generateCode,
  generateWrongCode,
} from '../lib/totp'
import { getEffectiveServerConfig } from '../types/account'

export function FailureScenarioToolbar() {
  const {
    selectedServerId,
    serverCredentials,
    getDemoTotpCode,
    setFailureScenarioCode,
    toggleSecretCorrupted,
    resetSecretCorruption,
  } = useTotp()

  const credential = serverCredentials.find((c) => c.id === selectedServerId)

  if (!credential) return null

  const applyDemoCode = (code: string) => {
    if (code) setFailureScenarioCode(code)
  }

  const handleWrongCode = () => {
    applyDemoCode(generateWrongCode(credential.config.digits))
  }

  const handlePreviousPeriod = () => {
    try {
      const totp = createTotp(credential.config)
      const ts = Date.now() - credential.config.period * 1000
      applyDemoCode(generateCode(totp, ts))
    } catch {
      /* ignore */
    }
  }

  const handleTypo = () => {
    const code = getDemoTotpCode()
    if (code) {
      applyDemoCode(flipOneDigit(code))
    }
  }

  const handleCurrentCode = () => {
    applyDemoCode(getDemoTotpCode())
  }

  const canUseTotpDemo = !!getDemoTotpCode()

  return (
    <div className="failure-toolbar">
      <h3>Demo: failure scenarios</h3>
      <p className="field-hint">
        Pre-fill the submitted code to see why authentication fails. Typo and
        current code use the selected authenticator account, or the first
        account / server snapshot if none is selected.
      </p>
      <div className="failure-toolbar__buttons">
        <button type="button" className="btn btn--secondary btn--sm" onClick={handleWrongCode}>
          Wrong code
        </button>
        <button type="button" className="btn btn--secondary btn--sm" onClick={handlePreviousPeriod}>
          Previous period
        </button>
        <button
          type="button"
          className="btn btn--secondary btn--sm"
          onClick={handleTypo}
          disabled={!canUseTotpDemo}
          title={
            canUseTotpDemo
              ? 'Flip one digit of the current TOTP'
              : 'Add an authenticator account or register on server first'
          }
        >
          Typo (1 digit)
        </button>
        <button
          type="button"
          className="btn btn--secondary btn--sm"
          onClick={handleCurrentCode}
          disabled={!canUseTotpDemo}
        >
          Current code
        </button>
        <button
          type="button"
          className={`btn btn--secondary btn--sm ${credential.secretCorrupted ? 'btn--warn' : ''}`}
          onClick={toggleSecretCorrupted}
        >
          {credential.secretCorrupted ? 'Server secret corrupted' : 'Corrupt server secret'}
        </button>
        {credential.secretCorrupted && (
          <button type="button" className="btn btn--secondary btn--sm" onClick={resetSecretCorruption}>
            Reset server secret
          </button>
        )}
      </div>
      {!canUseTotpDemo && (
        <p className="field-hint field-hint--error">
          Add to authenticator or register on server to use typo / current code demos.
        </p>
      )}
      {credential.secretCorrupted && (
        <p className="field-hint field-hint--error">
          Server is using a modified secret ({getEffectiveServerConfig(credential).secret.slice(0, 8)}…).
        </p>
      )}
    </div>
  )
}
