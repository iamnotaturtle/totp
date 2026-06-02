import { SetupPanel } from './components/SetupPanel'
import { AuthenticatorPanel } from './components/AuthenticatorPanel'
import { ServerPanel } from './components/ServerPanel'
import { TotpProvider } from './context/TotpContext'

export default function App() {
  return (
    <TotpProvider>
      <div className="app">
        <header className="site-header">
          <h1>TOTP Explorer</h1>
          <p className="tagline">
            See how Time-based One-Time Passwords work — client vs server on one
            page.
          </p>
        </header>

        <aside className="explainer">
          <h2>How TOTP works</h2>
          <ol>
            <li>
              <strong>Shared secret</strong> — enrolled once (often via QR
              code); never sent again with each login.
            </li>
            <li>
              <strong>Time step</strong> — both sides divide Unix time by the
              period (usually 30s) to get a counter value.
            </li>
            <li>
              <strong>HMAC</strong> — both run HMAC(secret, counter) and
              truncate to the digit count; no network needed on the client to
              display a code.
            </li>
            <li>
              <strong>Backup codes</strong> — separate one-time codes issued at
              signup (not in the QR). Used when the authenticator is lost; each
              code works once. Production apps store them hashed.
            </li>
          </ol>
          <p>
            Spec:{' '}
            <a
              href="https://datatracker.ietf.org/doc/html/rfc6238"
              target="_blank"
              rel="noopener noreferrer"
            >
              RFC 6238
            </a>
            . URI format inspired by{' '}
            <a
              href="https://github.com/stefansundin/2fa-qr"
              target="_blank"
              rel="noopener noreferrer"
            >
              2fa-qr
            </a>
            .
          </p>
        </aside>

        <p className="disclaimer" role="note">
          Demo only: secrets and backup codes live in browser memory and reset on
          refresh. Do not use real production credentials. Production apps need
          rate limiting, hashed backup storage, and replay protection.
        </p>

        <SetupPanel />

        <div className="split-panels">
          <AuthenticatorPanel />
          <ServerPanel />
        </div>

        <footer className="site-footer">
          <p>
            Built for learning — compare authenticator (client) and service
            (server) side by side.
          </p>
        </footer>
      </div>
    </TotpProvider>
  )
}
