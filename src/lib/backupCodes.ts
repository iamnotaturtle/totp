const CHARSET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

export function generateBackupCodes(count = 10, length = 8): string[] {
  const codes: string[] = []
  for (let i = 0; i < count; i++) {
    codes.push(generateOneCode(length))
  }
  return codes
}

function generateOneCode(length: number): string {
  const bytes = new Uint8Array(length)
  crypto.getRandomValues(bytes)
  let code = ''
  for (let i = 0; i < length; i++) {
    code += CHARSET[bytes[i] % CHARSET.length]
  }
  return code
}

export function normalizeBackupCode(code: string): string {
  return code.replace(/\s|-/g, '').toUpperCase()
}
