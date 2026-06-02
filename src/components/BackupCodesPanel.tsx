import type { ServerCredential } from '../types/account'

interface BackupCodesPanelProps {
  credential: ServerCredential
}

export function BackupCodesPanel({ credential }: BackupCodesPanelProps) {
  const unused = credential.backupCodes.filter((b) => !b.used)
  const allCodes = credential.backupCodes.map((b) => b.code).join('\n')

  const copyAll = async () => {
    try {
      await navigator.clipboard.writeText(allCodes)
    } catch {
      /* ignore */
    }
  }

  return (
    <div className="backup-codes-panel">
      <h3>Backup codes (one-time recovery)</h3>
      <p className="field-hint">
        Not part of TOTP or the QR code. In production, store hashed and show
        only once at signup. User saves these if they lose their authenticator.
      </p>
      <div className="backup-codes-actions">
        <button type="button" className="btn btn--secondary btn--sm" onClick={copyAll}>
          Copy all
        </button>
        <span className="backup-codes-count">
          {unused.length} of {credential.backupCodes.length} remaining
        </span>
      </div>
      <ul className="backup-codes-list">
        {credential.backupCodes.map((b) => (
          <li
            key={b.code}
            className={`backup-code-item mono ${b.used ? 'backup-code-item--used' : ''}`}
          >
            {b.code}
            <span className="backup-code-status">{b.used ? 'Used' : 'Available'}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
