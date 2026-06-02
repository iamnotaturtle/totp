import type { TotpConfig } from '../lib/otpUri'

export type { TotpConfig }

export type AuthMethod = 'totp' | 'backup'

export interface ClientAccount {
  id: string
  config: TotpConfig
  addedAt: number
}

export interface BackupCode {
  code: string
  used: boolean
}

export interface ServerCredential {
  id: string
  config: TotpConfig
  backupCodes: BackupCode[]
  lastAcceptedTimeStep: number | null
  secretCorrupted: boolean
  replayProtection: boolean
}

export interface AuthResult {
  success: boolean
  method: AuthMethod
  submittedCode: string
  serverCode: string | null
  failureReason?: string
  timeStep?: number
  unixTime: number
  serverUnixTime?: number
  window?: number
  delta?: number | null
  checkedSteps?: number[]
  replayRejected?: boolean
  backupCodesRemaining?: number
  matchedBackupCode?: string
}

export function cloneConfig(config: TotpConfig): TotpConfig {
  return { ...config }
}

export function accountLabel(config: TotpConfig): string {
  if (config.issuer && config.label) {
    return `${config.issuer} (${config.label})`
  }
  return config.issuer || config.label || 'Account'
}

export function generateId(): string {
  return crypto.randomUUID()
}

export function getEffectiveServerConfig(credential: ServerCredential): TotpConfig {
  if (credential.secretCorrupted) {
    return { ...credential.config, secret: `${credential.config.secret}X` }
  }
  return credential.config
}
