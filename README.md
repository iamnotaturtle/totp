# TOTP Explorer

Interactive single-page demo of **Time-based One-Time Passwords (TOTP)** — see how the authenticator (client) and service (server) use the same secret and time step to produce and verify codes.

**Live site:** [https://iamnotaturtle.github.io/totp/](https://iamnotaturtle.github.io/totp/)

## Features

### Enrollment (Step 1)

- Issuer, account label, Base32 secret (generate or paste)
- Advanced: algorithm (SHA1/SHA256/SHA512), digits (6/7/8), period
- Live `otpauth://` URI (editable) + QR code
- **Register on server** — snapshots config + generates one-time backup codes
- **Add to authenticator** — snapshots config on the client (repeatable for multiple accounts)

### Authenticator (client)

- Multiple account cards with live TOTP and countdown progress bars
- Select an account for “Fill from authenticator” on the server
- **Lost your device?** — submit a backup recovery code

### Server (authenticatee)

- Pick a registered credential (snapshotted params, not live draft)
- Backup codes list with used/available status
- Time-step preview (T−1, T, T+1) and which steps are in the validation window
- Server clock-offset slider (simulated drift)
- Clock-skew toggle (strict vs ±1 step)
- Replay-protection demo (reject same time step twice)
- Failure scenario toolbar (wrong code, previous period, typo, corrupt secret)
- Manual code input (TOTP or backup) with educational auth breakdown

## Quick start flow

1. Fill label + generate secret in Step 1.
2. Click **Register on server** (note backup codes on the right).
3. Click **Add to authenticator** (left).
4. On the server, **Fill from authenticator** → **Authenticate** → success.
5. Try **Wrong code** or **Corrupt server secret** → fail with breakdown.
6. Use a backup code from the server list in **Lost your device?** → success once.

## Local development

```bash
npm install
npm run dev
```

Open the URL Vite prints (paths are under `/totp/`).

## Build

```bash
npm run build
npm run preview
```

## Deploy

Pushes to `main` or `master` run [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). Enable **Pages → Source: GitHub Actions** in repository settings.

## Stack

- Vite + React + TypeScript
- [otpauth](https://www.npmjs.com/package/otpauth)
- [qrcode](https://www.npmjs.com/package/qrcode)

## Disclaimer

Demo only. Secrets and backup codes stay in browser memory and reset on refresh. Do not use real production credentials. Production apps should hash backup codes, enforce rate limits, and implement replay protection.
