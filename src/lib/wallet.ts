import { writable } from 'svelte/store'

const _viewerAddress = writable('')
export const viewerAddress = { subscribe: _viewerAddress.subscribe }

// Reads accounts without prompting — only populated if the wallet is already connected
async function detect() {
  const eth = (window as any).ethereum
  if (!eth) return
  try {
    const accounts: string[] = await eth.request({ method: 'eth_accounts' })
    _viewerAddress.set((accounts[0] ?? '').toLowerCase())
    eth.on('accountsChanged', (accs: string[]) => {
      _viewerAddress.set((accs[0] ?? '').toLowerCase())
    })
  } catch {
    // wallet unavailable or not yet unlocked — silently ignore
  }
}

if (typeof window !== 'undefined') detect()
