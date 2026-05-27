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

export function generateCode(totp: OTPAuth.TOTP): string {
  return totp.generate()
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
): number | null {
  return totp.validate({ token: token.replace(/\s/g, ''), window })
}

export function generateSecret(): string {
  const secret = new OTPAuth.Secret({ size: 20 })
  return secret.base32
}

export function getRemainingMs(totp: OTPAuth.TOTP): number {
  return totp.remaining()
}

export function getProgress(totp: OTPAuth.TOTP): number {
  const remaining = totp.remaining()
  const periodMs = totp.period * 1000
  return remaining / periodMs
}
