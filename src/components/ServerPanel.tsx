import { formatCode, getProgress } from '../lib/totp'
import { useTotp } from '../context/TotpContext'
import { CountdownBar } from './CountdownBar'

export function ServerPanel() {
  const {
    config,
    isValid,
    enrolled,
    allowClockSkew,
    setAllowClockSkew,
    authenticate,
    authResult,
    totp,
    tick,
  } = useTotp()

  void tick

  const progress = totp ? getProgress(totp) : 0
  const canAuth = isValid && enrolled && totp

  return (
    <section className="panel panel--server" aria-labelledby="server-heading">
      <header className="panel__header">
        <div className="panel__title-row">
          <span className="panel-icon panel-icon--server" aria-hidden>
            🖥️
          </span>
          <div>
            <span className="side-badge side-badge--server">Server</span>
            <h2 id="server-heading">Authenticatee</h2>
          </div>
        </div>
        <p className="panel__subtitle">
          The service — stores the same secret and independently verifies codes
          submitted by the client.
        </p>
      </header>

      <div className="panel-body">
        <div className="server-params">
          <h3>Stored parameters</h3>
          <dl className="param-list">
            <div>
              <dt>Issuer</dt>
              <dd>{config.issuer || '—'}</dd>
            </div>
            <div>
              <dt>Label</dt>
              <dd>{config.label || '—'}</dd>
            </div>
            <div>
              <dt>Secret</dt>
              <dd className="mono truncate">
                {config.secret ? `${config.secret.slice(0, 8)}…` : '—'}
              </dd>
            </div>
            <div>
              <dt>Algorithm</dt>
              <dd>{config.algorithm}</dd>
            </div>
            <div>
              <dt>Digits</dt>
              <dd>{config.digits}</dd>
            </div>
            <div>
              <dt>Period</dt>
              <dd>{config.period}s</dd>
            </div>
          </dl>
        </div>

        <label className="toggle-row">
          <input
            type="checkbox"
            checked={allowClockSkew}
            onChange={(e) => setAllowClockSkew(e.target.checked)}
          />
          <span>
            <strong>Allow clock skew</strong> — accept codes ±1 time step (RFC
            6238; ~{config.period * 3}s window with default period)
          </span>
        </label>
        {!allowClockSkew && (
          <p className="field-hint">
            Strict mode: only the current time step is accepted (window = 0).
          </p>
        )}

        <button
          type="button"
          className="btn btn--server btn--block auth-button"
          onClick={authenticate}
          disabled={!canAuth}
        >
          <span className="auth-button__label">Authenticate</span>
          {canAuth && totp && (
            <CountdownBar progress={progress} accent="server" />
          )}
        </button>

        {!enrolled && (
          <p className="helper-text">
            Add the account on the authenticator side first.
          </p>
        )}

        {authResult && (
          <AuthBreakdown result={authResult} period={config.period} />
        )}
      </div>
    </section>
  )
}

function AuthBreakdown({
  result,
  period,
}: {
  result: NonNullable<ReturnType<typeof useTotp>['authResult']>
  period: number
}) {
  return (
    <div
      className={`auth-result ${result.success ? 'auth-result--success' : 'auth-result--fail'}`}
      role="status"
    >
      <p className="auth-result__title">
        {result.success ? 'Authentication successful' : 'Authentication failed'}
      </p>

      <table className="breakdown-table">
        <tbody>
          <tr>
            <th>Unix time</th>
            <td className="mono">{result.unixTime}</td>
          </tr>
          <tr>
            <th>Time step</th>
            <td className="mono">
              {result.timeStep}{' '}
              <span className="muted">
                (= floor({result.unixTime} / {period}))
              </span>
            </td>
          </tr>
          <tr>
            <th>Client code</th>
            <td className="mono">{formatCode(result.clientCode)}</td>
          </tr>
          <tr>
            <th>Server expected</th>
            <td className="mono">{formatCode(result.serverCode)}</td>
          </tr>
          <tr>
            <th>Validation window</th>
            <td className="mono">±{result.window}</td>
          </tr>
          <tr>
            <th>Steps checked</th>
            <td className="mono">{result.checkedSteps.join(', ')}</td>
          </tr>
          <tr>
            <th>Delta</th>
            <td className="mono">
              {result.delta !== null ? result.delta : 'null (no match)'}
            </td>
          </tr>
        </tbody>
      </table>

      <p className="field-hint">
        Codes match only when secret, algorithm, digits, period, and time step
        align. Delta is the step offset between client and server (0 = same
        step).
      </p>
    </div>
  )
}
