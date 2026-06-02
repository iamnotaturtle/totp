import { formatCode } from '../lib/totp'
import { useTotp } from '../context/TotpContext'
import type { AuthResult } from '../context/TotpContext'
import { accountLabel } from '../types/account'
import { AuthCodeInput } from './AuthCodeInput'
import { BackupCodesPanel } from './BackupCodesPanel'
import { FailureScenarioToolbar } from './FailureScenarioToolbar'
import { ServerClockOffset } from './ServerClockOffset'
import { TimeStepPreview } from './TimeStepPreview'

export function ServerPanel() {
  const {
    serverCredentials,
    selectedServerId,
    setSelectedServerId,
    allowClockSkew,
    setAllowClockSkew,
    authResult,
    setReplayProtection,
  } = useTotp()

  const credential = serverCredentials.find((c) => c.id === selectedServerId)
  const config = credential?.config
  const period = config?.period ?? 30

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
          The service — stores a snapshot of enrollment and independently
          verifies submitted codes.
        </p>
      </header>

      <div className="panel-body">
        {serverCredentials.length === 0 ? (
          <p className="helper-text">
            Register on the server using Step 1 enrollment above.
          </p>
        ) : (
          <>
            <label className="field field--full">
              <span>Registered credential</span>
              <select
                value={selectedServerId ?? ''}
                onChange={(e) => setSelectedServerId(e.target.value || null)}
              >
                {serverCredentials.map((c) => (
                  <option key={c.id} value={c.id}>
                    {accountLabel(c.config)}
                  </option>
                ))}
              </select>
            </label>

            {credential && (
              <>
                <div className="server-params">
                  <h3>Stored parameters (snapshot)</h3>
                  <dl className="param-list">
                    <div>
                      <dt>Issuer</dt>
                      <dd>{config!.issuer || '—'}</dd>
                    </div>
                    <div>
                      <dt>Label</dt>
                      <dd>{config!.label || '—'}</dd>
                    </div>
                    <div>
                      <dt>Secret</dt>
                      <dd className="mono truncate">
                        {config!.secret ? `${config!.secret.slice(0, 8)}…` : '—'}
                      </dd>
                    </div>
                    <div>
                      <dt>Algorithm</dt>
                      <dd>{config!.algorithm}</dd>
                    </div>
                    <div>
                      <dt>Digits</dt>
                      <dd>{config!.digits}</dd>
                    </div>
                    <div>
                      <dt>Period</dt>
                      <dd>{config!.period}s</dd>
                    </div>
                  </dl>
                  {credential.secretCorrupted && (
                    <p className="field-hint field-hint--error">
                      Demo: server secret is corrupted (does not match client).
                    </p>
                  )}
                </div>

                <BackupCodesPanel credential={credential} />

                <TimeStepPreview />

                <ServerClockOffset />

                <label className="toggle-row">
                  <input
                    type="checkbox"
                    checked={allowClockSkew}
                    onChange={(e) => setAllowClockSkew(e.target.checked)}
                  />
                  <span>
                    <strong>Allow clock skew</strong> — accept codes ±1 time step
                    (~{period * 3}s with default period)
                  </span>
                </label>

                <label className="toggle-row">
                  <input
                    type="checkbox"
                    checked={credential.replayProtection}
                    onChange={(e) => setReplayProtection(e.target.checked)}
                  />
                  <span>
                    <strong>Reject reused TOTP codes</strong> — same time step
                    cannot be accepted twice
                  </span>
                </label>

                <FailureScenarioToolbar />

                <AuthCodeInput credential={credential} />

                {authResult && (
                  <AuthBreakdown result={authResult} period={period} />
                )}
              </>
            )}
          </>
        )}
      </div>
    </section>
  )
}

function AuthBreakdown({
  result,
  period,
}: {
  result: AuthResult
  period: number
}) {
  return (
    <div
      className={`auth-result ${result.success ? 'auth-result--success' : 'auth-result--fail'}`}
      role="status"
    >
      <p className="auth-result__title">
        {result.success ? 'Authentication successful' : 'Authentication failed'}
        <span className="auth-result__method">
          {' '}
          ({result.method === 'backup' ? 'backup code' : 'TOTP'})
        </span>
      </p>

      {result.failureReason && (
        <p className="auth-result__reason">{result.failureReason}</p>
      )}

      <table className="breakdown-table">
        <tbody>
          <tr>
            <th>Submitted</th>
            <td className="mono">
              {result.method === 'totp'
                ? formatCode(result.submittedCode)
                : result.submittedCode}
            </td>
          </tr>
          {result.method === 'totp' && result.serverCode && (
            <tr>
              <th>Server expected</th>
              <td className="mono">{formatCode(result.serverCode)}</td>
            </tr>
          )}
          <tr>
            <th>Client Unix time</th>
            <td className="mono">{result.unixTime}</td>
          </tr>
          {result.serverUnixTime !== undefined && (
            <tr>
              <th>Server Unix time</th>
              <td className="mono">{result.serverUnixTime}</td>
            </tr>
          )}
          {result.timeStep !== undefined && (
            <tr>
              <th>Time step</th>
              <td className="mono">
                {result.timeStep}{' '}
                <span className="muted">(floor(serverTime / {period}))</span>
              </td>
            </tr>
          )}
          {result.window !== undefined && (
            <tr>
              <th>Validation window</th>
              <td className="mono">±{result.window}</td>
            </tr>
          )}
          {result.checkedSteps && (
            <tr>
              <th>Steps checked</th>
              <td className="mono">{result.checkedSteps.join(', ')}</td>
            </tr>
          )}
          {result.delta !== undefined && result.method === 'totp' && (
            <tr>
              <th>Delta</th>
              <td className="mono">
                {result.delta !== null ? result.delta : 'null (no match)'}
              </td>
            </tr>
          )}
          {result.replayRejected && (
            <tr>
              <th>Replay</th>
              <td className="mono">Rejected</td>
            </tr>
          )}
          {result.method === 'backup' && result.backupCodesRemaining !== undefined && (
            <tr>
              <th>Backup codes left</th>
              <td className="mono">{result.backupCodesRemaining}</td>
            </tr>
          )}
        </tbody>
      </table>

      {result.method === 'totp' && (
        <p className="field-hint">
          Codes match only when secret, algorithm, digits, period, and time step
          align.
        </p>
      )}
    </div>
  )
}
