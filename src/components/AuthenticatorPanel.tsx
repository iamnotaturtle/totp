import { useTotp } from '../context/TotpContext'
import { accountLabel } from '../types/account'
import { CodeCard } from './CodeCard'
import { RecoveryPanel } from './RecoveryPanel'

export function AuthenticatorPanel() {
  const {
    isDraftValid,
    clientAccounts,
    selectedClientId,
    setSelectedClientId,
    addToAuthenticator,
    removeClientAccount,
  } = useTotp()

  return (
    <section className="panel panel--client" aria-labelledby="client-heading">
      <header className="panel__header">
        <div className="panel__title-row">
          <span className="panel-icon panel-icon--client" aria-hidden>
            📱
          </span>
          <div>
            <span className="side-badge side-badge--client">Client</span>
            <h2 id="client-heading">Authenticator</h2>
          </div>
        </div>
        <p className="panel__subtitle">
          Your device — generates codes locally from the shared secret and
          current time. No network call is needed to produce a code.
        </p>
      </header>

      <div className="panel-body">
        {clientAccounts.length === 0 ? (
          <>
            <p className="helper-text">
              {isDraftValid
                ? 'Simulate scanning the QR code to add this account to your authenticator app.'
                : 'Complete enrollment above (label + valid secret) before adding the account.'}
            </p>
            <button
              type="button"
              className="btn btn--primary btn--block"
              onClick={addToAuthenticator}
              disabled={!isDraftValid}
            >
              Add to authenticator
            </button>
          </>
        ) : (
          <>
            <div className="account-list">
              {clientAccounts.map((account) => (
                <CodeCard
                  key={account.id}
                  config={account.config}
                  selected={account.id === selectedClientId}
                  onSelect={() => setSelectedClientId(account.id)}
                  onRemove={() => removeClientAccount(account.id)}
                />
              ))}
            </div>
            <button
              type="button"
              className="btn btn--secondary btn--block"
              onClick={addToAuthenticator}
              disabled={!isDraftValid}
            >
              Add another account
            </button>
            <p className="field-hint">
              {selectedClientId
                ? `Selected: ${accountLabel(clientAccounts.find((a) => a.id === selectedClientId)!.config)}`
                : 'Select an account for “Fill from authenticator” on the server.'}
            </p>
          </>
        )}

        <RecoveryPanel />
      </div>
    </section>
  )
}
