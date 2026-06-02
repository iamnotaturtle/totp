import type { FormEvent } from 'react'
import { useTotp } from '../context/TotpContext'
import type { ServerCredential } from '../types/account'

interface AuthCodeInputProps {
  credential: ServerCredential | undefined
}

export function AuthCodeInput({ credential }: AuthCodeInputProps) {
  const {
    submittedCode,
    setSubmittedCode,
    authMethod,
    setAuthMethod,
    fillFromAuthenticator,
    selectedClientId,
    authenticate,
    authenticateBackup,
  } = useTotp()

  const digits = credential?.config.digits ?? 6
  const canFill = !!selectedClientId

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (authMethod === 'backup') {
      authenticateBackup(submittedCode)
    } else {
      authenticate()
    }
  }

  return (
    <form className="auth-code-input" onSubmit={handleSubmit}>
      <div className="auth-mode-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          className={`auth-mode-tab ${authMethod === 'totp' ? 'auth-mode-tab--active' : ''}`}
          aria-selected={authMethod === 'totp'}
          onClick={() => setAuthMethod('totp')}
        >
          TOTP code
        </button>
        <button
          type="button"
          role="tab"
          className={`auth-mode-tab ${authMethod === 'backup' ? 'auth-mode-tab--active' : ''}`}
          aria-selected={authMethod === 'backup'}
          onClick={() => setAuthMethod('backup')}
        >
          Backup code
        </button>
      </div>

      <label className="field field--full">
        <span>
          {authMethod === 'totp'
            ? `Submitted code (${digits} digits)`
            : 'Backup code (8 characters)'}
        </span>
        <input
          type="text"
          value={submittedCode}
          onChange={(e) => setSubmittedCode(e.target.value)}
          placeholder={
            authMethod === 'totp'
              ? 'Enter or fill from authenticator'
              : 'e.g. AB12CD34'
          }
          spellCheck={false}
          autoComplete="off"
        />
      </label>

      <div className="auth-code-actions">
        {authMethod === 'totp' && (
          <button
            type="button"
            className="btn btn--secondary"
            onClick={fillFromAuthenticator}
            disabled={!canFill}
          >
            Fill from authenticator
          </button>
        )}
        <button
          type="submit"
          className="btn btn--server"
          disabled={!credential}
        >
          {authMethod === 'totp' ? 'Authenticate' : 'Verify backup code'}
        </button>
      </div>
    </form>
  )
}
