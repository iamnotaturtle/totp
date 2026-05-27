import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import type { TotpAlgorithm } from '../lib/otpUri'
import { isValidBase32Secret } from '../lib/otpUri'
import { useTotp } from '../context/TotpContext'

export function SetupPanel() {
  const {
    config,
    updateField,
    uri,
    setUriFromString,
    generateNewSecret,
    isValid,
  } = useTotp()

  const [advancedOpen, setAdvancedOpen] = useState(false)
  const [qrDataUrl, setQrDataUrl] = useState('')
  const secretInvalid =
    config.secret !== '' && !isValidBase32Secret(config.secret)

  useEffect(() => {
    if (!isValid) {
      setQrDataUrl('')
      return
    }
    let cancelled = false
    QRCode.toDataURL(uri, { width: 220, margin: 2 })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url)
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl('')
      })
    return () => {
      cancelled = true
    }
  }, [uri, isValid])

  const handleUriChange = (value: string) => {
    setUriFromString(value)
  }

  const copyUri = async () => {
    try {
      await navigator.clipboard.writeText(uri)
    } catch {
      /* ignore */
    }
  }

  return (
    <section className="panel panel--setup">
      <header className="panel__header">
        <span className="step-badge">Step 1</span>
        <h2>Enrollment</h2>
        <p className="panel__subtitle">
          Configure the shared secret and parameters both sides use. In real
          apps, the server shows the QR code during sign-up.
        </p>
      </header>

      <div className="form-grid">
        <label className="field">
          <span>Issuer</span>
          <input
            type="text"
            placeholder="e.g. GitHub"
            value={config.issuer}
            onChange={(e) => updateField('issuer', e.target.value)}
          />
        </label>

        <label className="field">
          <span>Account label</span>
          <input
            type="text"
            placeholder="e.g. you@example.com"
            value={config.label}
            onChange={(e) => updateField('label', e.target.value)}
            className={config.label.trim() === '' ? 'invalid' : ''}
          />
        </label>

        <label className="field field--full">
          <span>Secret (Base32)</span>
          <div className="input-row">
            <input
              type="text"
              placeholder="Generate or paste a Base32 secret"
              value={config.secret}
              onChange={(e) => updateField('secret', e.target.value)}
              className={secretInvalid ? 'invalid' : ''}
              spellCheck={false}
              autoComplete="off"
            />
            <button
              type="button"
              className="btn btn--secondary"
              onClick={generateNewSecret}
            >
              Generate secret
            </button>
          </div>
          {secretInvalid && (
            <span className="field-hint field-hint--error">
              Secret must be valid Base32 (A–Z, 2–7), at least 16 characters.
            </span>
          )}
        </label>
      </div>

      <details
        className="advanced"
        open={advancedOpen}
        onToggle={(e) => setAdvancedOpen(e.currentTarget.open)}
      >
        <summary>Advanced options</summary>
        <div className="form-grid form-grid--3">
          <label className="field">
            <span>Algorithm</span>
            <select
              value={config.algorithm}
              onChange={(e) =>
                updateField('algorithm', e.target.value as TotpAlgorithm)
              }
            >
              <option value="SHA1">SHA1 (default)</option>
              <option value="SHA256">SHA256</option>
              <option value="SHA512">SHA512</option>
            </select>
          </label>

          <label className="field">
            <span>Digits</span>
            <select
              value={config.digits}
              onChange={(e) => updateField('digits', parseInt(e.target.value, 10))}
            >
              <option value={6}>6</option>
              <option value={7}>7</option>
              <option value={8}>8</option>
            </select>
          </label>

          <label className="field">
            <span>Period (seconds)</span>
            <input
              type="number"
              min={1}
              max={300}
              value={config.period}
              onChange={(e) =>
                updateField('period', Math.max(1, parseInt(e.target.value, 10) || 30))
              }
            />
          </label>
        </div>
        <p className="field-hint">
          Google Authenticator ignores advanced options; apps like Yubico
          Authenticator and Aegis support them.
        </p>
      </details>

      <div className="enrollment-artifacts">
        <label className="field field--full">
          <span>
            otpauth URI{' '}
            <button type="button" className="btn-text" onClick={copyUri}>
              Copy
            </button>
          </span>
          <textarea
            className="uri-field"
            value={uri}
            onChange={(e) => handleUriChange(e.target.value)}
            rows={3}
            spellCheck={false}
          />
        </label>

        <div className="qr-block">
          <span className="field-label">QR code</span>
          {qrDataUrl ? (
            <img src={qrDataUrl} alt="TOTP enrollment QR code" width={220} height={220} />
          ) : (
            <div className="qr-placeholder">
              Enter a valid label and secret to generate a QR code.
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
