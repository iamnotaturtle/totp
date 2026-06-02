import * as OTPAuth from 'otpauth'
import type { TotpConfig } from './otpUri'
import { normalizeSecret } from './otpUri'

export function createTotp(config: TotpConfig): OTPAuth.TOTP {
  return new OTPAuth.TOTP({
    issuer: config.issuer || undefined,
    label: config.label,
    algorithm: config.algorithm,
    digits: config.digits,
    period: config.period,
    secret: OTPAuth.Secret.fromBase32(normalizeSecret(config.secret)),
  })
}

export function generateCode(
  totp: OTPAuth.TOTP,
  timestamp = Date.now(),
): string {
  return totp.generate({ timestamp })
}

export function formatCode(code: string): string {
  const groups: string[] = []
  for (let i = 0; i < code.length; i += 3) {
    groups.push(code.slice(i, i + 3))
  }
  return groups.join(' ')
}

export function getTimeStep(period: number, now = Date.now()): number {
  return Math.floor(now / 1000 / period)
}

export function validateCode(
  totp: OTPAuth.TOTP,
  token: string,
  window: number,
  timestamp = Date.now(),
): number | null {
  return totp.validate({
    token: token.replace(/\s/g, ''),
    window,
    timestamp,
  })
}

export function generateSecret(): string {
  const secret = new OTPAuth.Secret({ size: 20 })
  return secret.base32
}

export function getRemainingMs(
  totp: OTPAuth.TOTP,
  timestamp = Date.now(),
): number {
  return totp.remaining({ timestamp })
}

export function getProgress(
  totp: OTPAuth.TOTP,
  timestamp = Date.now(),
): number {
  const remaining = totp.remaining({ timestamp })
  const periodMs = totp.period * 1000
  return remaining / periodMs
}

export function generateWrongCode(digits: number): string {
  let code = ''
  for (let i = 0; i < digits; i++) {
    code += Math.floor(Math.random() * 10).toString()
  }
  return code
}

export function flipOneDigit(code: string): string {
  const normalized = code.replace(/\s/g, '')
  if (!normalized) return code

  for (let attempt = 0; attempt < 10; attempt++) {
    const chars = normalized.split('')
    const idx = Math.floor(Math.random() * chars.length)
    const digit = parseInt(chars[idx], 10)
    if (Number.isNaN(digit)) continue
    chars[idx] = ((digit + 1) % 10).toString()
    const flipped = chars.join('')
    if (flipped !== normalized) return flipped
  }

  // Fallback: flip last digit
  const chars = normalized.split('')
  const last = parseInt(chars[chars.length - 1], 10)
  chars[chars.length - 1] = ((last + 1) % 10).toString()
  return chars.join('')
}
