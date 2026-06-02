import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import {
  buildOtpUri,
  isSetupValid,
  parseOtpUri,
  type TotpConfig,
} from '../lib/otpUri'
import { generateBackupCodes, normalizeBackupCode } from '../lib/backupCodes'
import {
  createTotp,
  generateCode,
  generateSecret,
  getTimeStep,
  validateCode,
} from '../lib/totp'
import type {
  AuthMethod,
  AuthResult,
  ClientAccount,
  ServerCredential,
} from '../types/account'
import {
  cloneConfig,
  generateId,
  getEffectiveServerConfig,
} from '../types/account'

interface TotpContextValue {
  draftConfig: TotpConfig
  updateField: <K extends keyof TotpConfig>(key: K, value: TotpConfig[K]) => void
  uri: string
  setUriFromString: (uri: string) => void
  generateNewSecret: () => void
  isDraftValid: boolean
  clientAccounts: ClientAccount[]
  serverCredentials: ServerCredential[]
  selectedClientId: string | null
  selectedServerId: string | null
  setSelectedClientId: (id: string | null) => void
  setSelectedServerId: (id: string | null) => void
  registerOnServer: () => void
  addToAuthenticator: () => void
  removeClientAccount: (id: string) => void
  allowClockSkew: boolean
  setAllowClockSkew: (value: boolean) => void
  serverClockOffsetSec: number
  setServerClockOffsetSec: (sec: number) => void
  submittedCode: string
  setSubmittedCode: (code: string) => void
  authMethod: AuthMethod
  setAuthMethod: (method: AuthMethod) => void
  tick: number
  authenticate: () => void
  authenticateBackup: (code: string) => void
  authResult: AuthResult | null
  clearAuthResult: () => void
  getClientCode: (accountId: string) => string
  getDemoTotpCode: () => string
  fillFromAuthenticator: () => void
  toggleSecretCorrupted: () => void
  resetSecretCorruption: () => void
  setReplayProtection: (enabled: boolean) => void
  setFailureScenarioCode: (code: string) => void
}

const defaultConfig: TotpConfig = {
  label: '',
  issuer: '',
  secret: '',
  algorithm: 'SHA1',
  digits: 6,
  period: 30,
}

const TotpContext = createContext<TotpContextValue | null>(null)

export function TotpProvider({ children }: { children: ReactNode }) {
  const [draftConfig, setDraftConfig] = useState<TotpConfig>(defaultConfig)
  const [uriOverride, setUriOverride] = useState<string | null>(null)
  const [clientAccounts, setClientAccounts] = useState<ClientAccount[]>([])
  const [serverCredentials, setServerCredentials] = useState<ServerCredential[]>([])
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null)
  const [selectedServerId, setSelectedServerId] = useState<string | null>(null)
  const [allowClockSkew, setAllowClockSkew] = useState(true)
  const [serverClockOffsetSec, setServerClockOffsetSec] = useState(0)
  const [submittedCode, setSubmittedCode] = useState('')
  const [authMethod, setAuthMethod] = useState<AuthMethod>('totp')
  const [tick, setTick] = useState(0)
  const [authResult, setAuthResult] = useState<AuthResult | null>(null)

  const isDraftValid = isSetupValid(draftConfig)
  const uri = uriOverride ?? buildOtpUri(draftConfig)

  const selectedServer = serverCredentials.find((c) => c.id === selectedServerId)

  const hasActiveAccounts =
    clientAccounts.length > 0 && serverCredentials.length > 0

  useEffect(() => {
    if (!hasActiveAccounts) return
    const interval = setInterval(() => setTick((t) => t + 1), 100)
    return () => clearInterval(interval)
  }, [hasActiveAccounts])

  useEffect(() => {
    if (clientAccounts.length === 0) return
    if (selectedClientId && clientAccounts.some((a) => a.id === selectedClientId)) {
      return
    }
    setSelectedClientId(clientAccounts[0].id)
  }, [clientAccounts, selectedClientId])

  const updateField = useCallback(
    <K extends keyof TotpConfig>(key: K, value: TotpConfig[K]) => {
      setUriOverride(null)
      setDraftConfig((prev) => ({ ...prev, [key]: value }))
      setAuthResult(null)
    },
    [],
  )

  const setUriFromString = useCallback((uriStr: string) => {
    setUriOverride(uriStr)
    const parsed = parseOtpUri(uriStr)
    if (parsed) {
      setDraftConfig(parsed)
      setAuthResult(null)
    }
  }, [])

  const generateNewSecret = useCallback(() => {
    setUriOverride(null)
    setDraftConfig((prev) => ({ ...prev, secret: generateSecret() }))
    setAuthResult(null)
  }, [])

  const registerOnServer = useCallback(() => {
    if (!isDraftValid) return
    const id = generateId()
    const codes = generateBackupCodes().map((code) => ({ code, used: false }))
    const credential: ServerCredential = {
      id,
      config: cloneConfig(draftConfig),
      backupCodes: codes,
      lastAcceptedTimeStep: null,
      secretCorrupted: false,
      replayProtection: false,
    }
    setServerCredentials((prev) => [...prev, credential])
    setSelectedServerId(id)
    setAuthResult(null)
  }, [draftConfig, isDraftValid])

  const addToAuthenticator = useCallback(() => {
    if (!isDraftValid) return
    const id = generateId()
    const account: ClientAccount = {
      id,
      config: cloneConfig(draftConfig),
      addedAt: Date.now(),
    }
    setClientAccounts((prev) => [...prev, account])
    setSelectedClientId(id)
    setAuthResult(null)
  }, [draftConfig, isDraftValid])

  const removeClientAccount = useCallback((id: string) => {
    setClientAccounts((prev) => prev.filter((a) => a.id !== id))
    setSelectedClientId((current) => (current === id ? null : current))
    setAuthResult(null)
  }, [])

  const getClientCode = useCallback(
    (accountId: string) => {
      const account = clientAccounts.find((a) => a.id === accountId)
      if (!account) return ''
      try {
        const totp = createTotp(account.config)
        return generateCode(totp)
      } catch {
        return ''
      }
    },
    [clientAccounts, tick],
  )

  const getDemoTotpCode = useCallback((): string => {
    if (selectedClientId) {
      const code = getClientCode(selectedClientId)
      if (code) return code
    }
    for (const account of clientAccounts) {
      const code = getClientCode(account.id)
      if (code) return code
    }
    if (selectedServer) {
      try {
        const totp = createTotp(selectedServer.config)
        return generateCode(totp)
      } catch {
        return ''
      }
    }
    return ''
  }, [selectedClientId, clientAccounts, getClientCode, selectedServer, tick])

  const fillFromAuthenticator = useCallback(() => {
    const code = getDemoTotpCode()
    if (!code) return
    setSubmittedCode(code)
    setAuthMethod('totp')
    setAuthResult(null)
  }, [getDemoTotpCode])

  const getServerTimestamp = useCallback(() => {
    return Date.now() + serverClockOffsetSec * 1000
  }, [serverClockOffsetSec])

  const authenticate = useCallback(() => {
    if (!selectedServer) return
    const token = submittedCode.replace(/\s/g, '')
    if (!token) {
      setAuthResult({
        success: false,
        method: 'totp',
        submittedCode: '',
        serverCode: null,
        failureReason: 'No code submitted.',
        unixTime: Math.floor(Date.now() / 1000),
      })
      return
    }

    const serverConfig = getEffectiveServerConfig(selectedServer)
    const serverTs = getServerTimestamp()
    let totp: ReturnType<typeof createTotp>
    try {
      totp = createTotp(serverConfig)
    } catch {
      setAuthResult({
        success: false,
        method: 'totp',
        submittedCode: token,
        serverCode: null,
        failureReason: 'Invalid server credential configuration.',
        unixTime: Math.floor(Date.now() / 1000),
      })
      return
    }

    const window = allowClockSkew ? 1 : 0
    const serverCode = generateCode(totp, serverTs)
    const timeStep = getTimeStep(serverConfig.period, serverTs)
    const unixTime = Math.floor(Date.now() / 1000)
    const serverUnixTime = Math.floor(serverTs / 1000)

    const checkedSteps: number[] = []
    for (let d = -window; d <= window; d++) {
      checkedSteps.push(timeStep + d)
    }

    const delta = validateCode(totp, token, window, serverTs)
    const matchedStep = delta !== null ? timeStep + delta : null

    if (
      selectedServer.replayProtection &&
      matchedStep !== null &&
      selectedServer.lastAcceptedTimeStep === matchedStep
    ) {
      setAuthResult({
        success: false,
        method: 'totp',
        submittedCode: token,
        serverCode,
        failureReason: 'Code already used for this time step (replay protection).',
        timeStep,
        unixTime,
        serverUnixTime,
        window,
        delta,
        checkedSteps,
        replayRejected: true,
      })
      return
    }

    const success = delta !== null

    if (success && selectedServer.replayProtection && matchedStep !== null) {
      setServerCredentials((prev) =>
        prev.map((c) =>
          c.id === selectedServer.id
            ? { ...c, lastAcceptedTimeStep: matchedStep }
            : c,
        ),
      )
    }

    setAuthResult({
      success,
      method: 'totp',
      submittedCode: token,
      serverCode,
      failureReason: success
        ? undefined
        : selectedServer.secretCorrupted
          ? 'Code does not match — server secret may be corrupted or out of sync.'
          : serverClockOffsetSec !== 0 && !allowClockSkew
            ? 'Code does not match — try enabling clock skew or adjusting server clock offset.'
            : 'Code does not match server expectation for the current time step.',
      timeStep,
      unixTime,
      serverUnixTime,
      window,
      delta,
      checkedSteps,
      replayRejected: false,
    })
  }, [
    selectedServer,
    submittedCode,
    allowClockSkew,
    serverClockOffsetSec,
    getServerTimestamp,
  ])

  const authenticateBackup = useCallback(
    (code: string) => {
      if (!selectedServer) return
      const normalized = normalizeBackupCode(code)
      if (!normalized) {
        setAuthResult({
          success: false,
          method: 'backup',
          submittedCode: code,
          serverCode: null,
          failureReason: 'No backup code submitted.',
          unixTime: Math.floor(Date.now() / 1000),
        })
        return
      }

      const match = selectedServer.backupCodes.find((b) => b.code === normalized)
      const remaining = selectedServer.backupCodes.filter((b) => !b.used).length

      if (!match) {
        setAuthResult({
          success: false,
          method: 'backup',
          submittedCode: normalized,
          serverCode: null,
          failureReason: 'Backup code not recognized.',
          unixTime: Math.floor(Date.now() / 1000),
          backupCodesRemaining: remaining,
        })
        return
      }

      if (match.used) {
        setAuthResult({
          success: false,
          method: 'backup',
          submittedCode: normalized,
          serverCode: null,
          failureReason: 'Backup code already used (one-time only).',
          unixTime: Math.floor(Date.now() / 1000),
          backupCodesRemaining: remaining,
          matchedBackupCode: normalized,
        })
        return
      }

      setServerCredentials((prev) =>
        prev.map((c) => {
          if (c.id !== selectedServer.id) return c
          return {
            ...c,
            backupCodes: c.backupCodes.map((b) =>
              b.code === normalized ? { ...b, used: true } : b,
            ),
          }
        }),
      )

      setAuthResult({
        success: true,
        method: 'backup',
        submittedCode: normalized,
        serverCode: null,
        unixTime: Math.floor(Date.now() / 1000),
        backupCodesRemaining: remaining - 1,
        matchedBackupCode: normalized,
      })
    },
    [selectedServer],
  )

  const clearAuthResult = useCallback(() => setAuthResult(null), [])

  const toggleSecretCorrupted = useCallback(() => {
    if (!selectedServerId) return
    setServerCredentials((prev) =>
      prev.map((c) =>
        c.id === selectedServerId
          ? { ...c, secretCorrupted: !c.secretCorrupted }
          : c,
      ),
    )
    setAuthResult(null)
  }, [selectedServerId])

  const resetSecretCorruption = useCallback(() => {
    if (!selectedServerId) return
    setServerCredentials((prev) =>
      prev.map((c) =>
        c.id === selectedServerId ? { ...c, secretCorrupted: false } : c,
      ),
    )
    setAuthResult(null)
  }, [selectedServerId])

  const setReplayProtection = useCallback(
    (enabled: boolean) => {
      if (!selectedServerId) return
      setServerCredentials((prev) =>
        prev.map((c) =>
          c.id === selectedServerId
            ? { ...c, replayProtection: enabled, lastAcceptedTimeStep: null }
            : c,
        ),
      )
      setAuthResult(null)
    },
    [selectedServerId],
  )

  const setFailureScenarioCode = useCallback((code: string) => {
    setSubmittedCode(code)
    setAuthMethod('totp')
    setAuthResult(null)
  }, [])

  const value: TotpContextValue = {
    draftConfig,
    updateField,
    uri,
    setUriFromString,
    generateNewSecret,
    isDraftValid,
    clientAccounts,
    serverCredentials,
    selectedClientId,
    selectedServerId,
    setSelectedClientId,
    setSelectedServerId,
    registerOnServer,
    addToAuthenticator,
    removeClientAccount,
    allowClockSkew,
    setAllowClockSkew,
    serverClockOffsetSec,
    setServerClockOffsetSec,
    submittedCode,
    setSubmittedCode,
    authMethod,
    setAuthMethod,
    tick,
    authenticate,
    authenticateBackup,
    authResult,
    clearAuthResult,
    getClientCode,
    getDemoTotpCode,
    fillFromAuthenticator,
    toggleSecretCorrupted,
    resetSecretCorruption,
    setReplayProtection,
    setFailureScenarioCode,
  }

  return <TotpContext.Provider value={value}>{children}</TotpContext.Provider>
}

export function useTotp(): TotpContextValue {
  const ctx = useContext(TotpContext)
  if (!ctx) {
    throw new Error('useTotp must be used within TotpProvider')
  }
  return ctx
}

export type { AuthResult, AuthMethod, ClientAccount, ServerCredential }
