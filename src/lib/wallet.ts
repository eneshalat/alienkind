import { writable } from 'svelte/store'

const _viewerAddress = writable('')
export const viewerAddress = { subscribe: _viewerAddress.subscribe }

async function handleAccounts(accounts: string[]) {
  const addr = (accounts[0] ?? '').toLowerCase()
  _viewerAddress.set(addr)
}

// Reads accounts without prompting — only populated if the wallet is already connected
async function detect() {
  const eth = (window as any).ethereum
  if (!eth) return
  try {
    const accounts: string[] = await eth.request({ method: 'eth_accounts' })
    handleAccounts(accounts)
    eth.on('accountsChanged', handleAccounts)
  } catch {
    // wallet unavailable or not yet unlocked — silently ignore
  }
}

export async function connect() {
  const eth = (window as any).ethereum
  if (!eth) {
    alert('No Web3 wallet detected. Please install MetaMask or similar.')
    return
  }
  try {
    const accounts: string[] = await eth.request({ method: 'eth_requestAccounts' })
    handleAccounts(accounts)
  } catch (err) {
    console.error('User rejected or error:', err)
  }
}

if (typeof window !== 'undefined') detect()
