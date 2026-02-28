export function decodeBase64(b64: string): string {
  try {
    return decodeURIComponent(escape(atob(b64)))
  } catch {
    return b64
  }
}

export function encodeBase64(text: string): string {
  return btoa(unescape(encodeURIComponent(text)))
}
