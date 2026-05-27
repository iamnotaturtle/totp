export type TotpAlgorithm = 'SHA1' | 'SHA256' | 'SHA512'

export interface TotpConfig {
  label: string
  issuer: string
  secret: string
  algorithm: TotpAlgorithm
  digits: number
  period: number
}

const DEFAULT_PERIOD = 30
const DEFAULT_DIGITS = 6
const DEFAULT_ALGORITHM: TotpAlgorithm = 'SHA1'

export function normalizeSecret(secret: string): string {
  return secret.replace(/\s/g, '').toUpperCase()
}

export function isValidBase32Secret(secret: string): boolean {
  const normalized = normalizeSecret(secret)
  if (normalized.length < 16) return false
  return /^[A-Z2-7]+=*$/.test(normalized)
}

export function buildOtpUri(config: TotpConfig): string {
  const secret = normalizeSecret(config.secret)
  const label = config.label.trim()
  const issuer = config.issuer.trim()

  let uri = `otpauth://totp/${encodeURIComponent(label)}?secret=${secret}`
  if (issuer) {
    uri += `&issuer=${encodeURIComponent(issuer)}`
  }

  const algorithm = config.algorithm.toUpperCase()
  if (algorithm !== DEFAULT_ALGORITHM) {
    uri += `&algorithm=${algorithm}`
  }
  if (config.digits !== DEFAULT_DIGITS) {
    uri += `&digits=${config.digits}`
  }
  if (config.period !== DEFAULT_PERIOD) {
    uri += `&period=${config.period}`
  }

  return uri
}

function decodeParam(value: string | null): string {
  return value ? decodeURIComponent(value) : ''
}

export function parseOtpUri(uri: string): TotpConfig | null {
  try {
    const url = new URL(uri.trim())
    const urlType = url.host || url.pathname.split('/')[2]
    if (url.protocol !== 'otpauth:' || urlType !== 'totp') {
      return null
    }

    const secret = url.searchParams.get('secret')
    if (!secret || !isValidBase32Secret(secret)) {
      return null
    }

    let label = decodeParam(
      url.pathname.slice(url.host ? 1 : 7) || url.pathname.replace(/^\/+/, ''),
    )
    const issuer = decodeParam(url.searchParams.get('issuer'))

    if (issuer && label.startsWith(`${issuer}:`)) {
      label = label.slice(issuer.length + 1)
    }

    const algorithmParam = url.searchParams.get('algorithm')?.toUpperCase()
    let algorithm: TotpAlgorithm = DEFAULT_ALGORITHM
    if (algorithmParam === 'SHA256' || algorithmParam === 'SHA512') {
      algorithm = algorithmParam
    }

    const digitsParam = url.searchParams.get('digits')
    const digits = digitsParam ? parseInt(digitsParam, 10) : DEFAULT_DIGITS
    if (![6, 7, 8].includes(digits)) {
      return null
    }

    const periodParam = url.searchParams.get('period')
    const period = periodParam ? parseInt(periodParam, 10) : DEFAULT_PERIOD
    if (!period || period < 1) {
      return null
    }

    return {
      label,
      issuer,
      secret: normalizeSecret(secret),
      algorithm,
      digits,
      period,
    }
  } catch {
    return null
  }
}

export function isSetupValid(config: TotpConfig): boolean {
  return (
    config.label.trim() !== '' &&
    isValidBase32Secret(config.secret)
  )
}
