# TOTP Explorer

Interactive single-page demo of **Time-based One-Time Passwords (TOTP)** — see how the authenticator (client) and service (server) use the same secret and time step to produce and verify codes.

**Live site:** [https://iamnotaturtle.github.io/totp/](https://iamnotaturtle.github.io/totp/)

## Features

- **Enrollment** — issuer, account label, Base32 secret (generate or paste), advanced algorithm/digits/period
- **QR code + `otpauth://` URI** — editable URI (re-parses fields), inspired by [2fa-qr](https://github.com/stefansundin/2fa-qr)
- **Authenticator (client)** — add account, live TOTP with countdown progress bar
- **Server (authenticatee)** — stored params, clock-skew toggle (strict vs ±1 step), authenticate with breakdown

## Local development

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173/totp/`).

## Build

```bash
npm run build
npm run preview
```

## Deploy

Pushes to `main` or `master` run [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) and publish to GitHub Pages. Enable **Pages → Source: GitHub Actions** in the repository settings.

## Stack

- [Vite](https://vitejs.dev/) + React + TypeScript
- [otpauth](https://www.npmjs.com/package/otpauth) — TOTP generation and validation
- [qrcode](https://www.npmjs.com/package/qrcode) — QR rendering

## Disclaimer

Demo only. Secrets stay in browser memory and reset on refresh. Do not use real production credentials.
