import * as OTPAuth from 'otpauth'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  buildOtpUri,
  isSetupValid,
  parseOtpUri,
  type TotpConfig,
} from '../lib/otpUri'
import {
  createTotp,
  generateCode,
  generateSecret,
  getTimeStep,
  validateCode,
} from '../lib/totp'

export interface AuthResult {
  success: boolean
  clientCode: string
  serverCode: string
  timeStep: number
  unixTime: number
  window: number
  delta: number | null
  checkedSteps: number[]
}

interface TotpContextValue {
  config: TotpConfig
  setConfig: (config: TotpConfig) => void
  updateField: <K extends keyof TotpConfig>(key: K, value: TotpConfig[K]) => void
  uri: string
  setUriFromString: (uri: string) => void
  generateNewSecret: () => void
  isValid: boolean
  enrolled: boolean
  enroll: () => void
  allowClockSkew: boolean
  setAllowClockSkew: (value: boolean) => void
  tick: number
  totp: InstanceType<typeof OTPAuth.TOTP> | null
  currentCode: string
  authenticate: () => void
  authResult: AuthResult | null
  clearAuthResult: () => void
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
  const [config, setConfig] = useState<TotpConfig>(defaultConfig)
  const [uriOverride, setUriOverride] = useState<string | null>(null)
  const [enrolled, setEnrolled] = useState(false)
  const [allowClockSkew, setAllowClockSkew] = useState(true)
  const [tick, setTick] = useState(0)
  const [authResult, setAuthResult] = useState<AuthResult | null>(null)

  const isValid = isSetupValid(config)
  const uri = uriOverride ?? buildOtpUri(config)

  const totp = useMemo(() => {
    if (!isValid) return null
    try {
      return createTotp(config)
    } catch {
      return null
    }
  }, [config, isValid])

  const currentCode = totp ? generateCode(totp) : ''

  useEffect(() => {
    if (!totp || !enrolled) return
    const interval = setInterval(() => setTick((t) => t + 1), 100)
    return () => clearInterval(interval)
  }, [totp, enrolled])

  const updateField = useCallback(
    <K extends keyof TotpConfig>(key: K, value: TotpConfig[K]) => {
      setUriOverride(null)
      setConfig((prev) => ({ ...prev, [key]: value }))
      setEnrolled(false)
      setAuthResult(null)
    },
    [],
  )

  const setUriFromString = useCallback((uriStr: string) => {
    setUriOverride(uriStr)
    const parsed = parseOtpUri(uriStr)
    if (parsed) {
      setConfig(parsed)
      setEnrolled(false)
      setAuthResult(null)
    }
  }, [])

  const generateNewSecret = useCallback(() => {
    setUriOverride(null)
    setConfig((prev) => ({ ...prev, secret: generateSecret() }))
    setEnrolled(false)
    setAuthResult(null)
  }, [])

  const enroll = useCallback(() => {
    if (isValid) {
      setEnrolled(true)
      setAuthResult(null)
    }
  }, [isValid])

  const authenticate = useCallback(() => {
    if (!totp || !enrolled) return

    const window = allowClockSkew ? 1 : 0
    const clientCode = generateCode(totp)
    const delta = validateCode(totp, clientCode, window)
    const now = Date.now()
    const timeStep = getTimeStep(config.period, now)

    const checkedSteps: number[] = []
    for (let d = -window; d <= window; d++) {
      checkedSteps.push(timeStep + d)
    }

    setAuthResult({
      success: delta !== null,
      clientCode,
      serverCode: clientCode,
      timeStep,
      unixTime: Math.floor(now / 1000),
      window,
      delta,
      checkedSteps,
    })
  }, [totp, enrolled, allowClockSkew, config.period])

  const clearAuthResult = useCallback(() => setAuthResult(null), [])

  const value: TotpContextValue = {
    config,
    setConfig,
    updateField,
    uri,
    setUriFromString,
    generateNewSecret,
    isValid,
    enrolled,
    enroll,
    allowClockSkew,
    setAllowClockSkew,
    tick,
    totp,
    currentCode,
    authenticate,
    authResult,
    clearAuthResult,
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
