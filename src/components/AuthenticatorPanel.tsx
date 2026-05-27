import { useTotp } from '../context/TotpContext'
import { CodeCard } from './CodeCard'

export function AuthenticatorPanel() {
  const { isValid, enrolled, enroll } = useTotp()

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

      {!enrolled ? (
        <div className="panel-body">
          <p className="helper-text">
            {isValid
              ? 'Simulate scanning the QR code to add this account to your authenticator app.'
              : 'Complete enrollment above (label + valid secret) before adding the account.'}
          </p>
          <button
            type="button"
            className="btn btn--primary btn--block"
            onClick={enroll}
            disabled={!isValid}
          >
            Add to authenticator
          </button>
        </div>
      ) : (
        <div className="panel-body">
          <CodeCard />
        </div>
      )}
    </section>
  )
}
