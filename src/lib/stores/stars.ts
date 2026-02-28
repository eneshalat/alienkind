import { writable } from 'svelte/store'
import { publicClient } from '../monad'
import { STAR_FACTORY_ABI } from '../abi'

export interface StarData {
  id: number
  raw: string // base64
  position: [number, number, number]
  owner: string
  txHash: string
}

// 1 world unit = 1 CSS pixel; Z spread gives depth when orbiting
const VW = typeof window !== 'undefined' ? window.innerWidth : 1280
const VH = typeof window !== 'undefined' ? window.innerHeight : 720

function seededPosition(seed: number): [number, number, number] {
  const rng = (n: number) => {
    const x = Math.sin(seed * 9301 + n * 49297 + 233720) * 139968
    return x - Math.floor(x)
  }
  return [
    (rng(0) - 0.5) * VW  * 0.85,
    (rng(1) - 0.5) * VH  * 0.85,
    (rng(2) - 0.5) * 700,          // ±350 units deep
  ]
}

const FACTORY_ADDRESS = (import.meta.env.VITE_FACTORY_ADDRESS ?? '') as `0x${string}`
const IS_MOCK = !FACTORY_ADDRESS || FACTORY_ADDRESS === '0x0000000000000000000000000000000000000000'

const MOCK_STARS: StarData[] = [
  { id: 0, raw: btoa('Hello from the void...'), position: seededPosition(0), owner: '0x0000000000000000000000000000000000000000', txHash: '' },
  { id: 1, raw: btoa('Are you there?'), position: seededPosition(1), owner: '0x0000000000000000000000000000000000000000', txHash: '' },
  { id: 2, raw: btoa('The stars remember everything.'), position: seededPosition(2), owner: '0x0000000000000000000000000000000000000000', txHash: '' },
  { id: 3, raw: btoa('Cast your message into eternity.'), position: seededPosition(3), owner: '0x0000000000000000000000000000000000000000', txHash: '' },
  { id: 4, raw: btoa('I was here.'), position: seededPosition(4), owner: '0x0000000000000000000000000000000000000000', txHash: '' },
]

const starBornEvent = STAR_FACTORY_ABI.find(
  (x): x is Extract<typeof STAR_FACTORY_ABI[number], { type: 'event' }> =>
    x.type === 'event' && x.name === 'StarBorn'
)!

async function fetchFromChain(): Promise<StarData[]> {
  console.log('[alienkind] fetching stars from', FACTORY_ADDRESS)

  const total = await publicClient.readContract({
    address: FACTORY_ADDRESS,
    abi: STAR_FACTORY_ABI,
    functionName: 'totalStars',
  })

  const count = Number(total)
  console.log('[alienkind] totalStars:', count)
  if (count === 0) return []

  const ids = Array.from({ length: count }, (_, i) => i)

  // Fetch messages + owners in parallel; getLogs is best-effort for tx hashes
  const [messageResults, ownerResults] = await Promise.all([
    publicClient.multicall({
      contracts: ids.map(i => ({
        address: FACTORY_ADDRESS,
        abi: STAR_FACTORY_ABI,
        functionName: 'getMessage' as const,
        args: [BigInt(i)] as const,
      })),
    }),
    publicClient.multicall({
      contracts: ids.map(i => ({
        address: FACTORY_ADDRESS,
        abi: STAR_FACTORY_ABI,
        functionName: 'ownerOf' as const,
        args: [BigInt(i)] as const,
      })),
    }),
  ])

  // getLogs is best-effort — some RPCs restrict large block ranges
  const txHashMap = new Map<number, string>()
  try {
    const logs = await publicClient.getLogs({
      address: FACTORY_ADDRESS,
      event: starBornEvent,
      fromBlock: 0n,
    })
    for (const log of logs) {
      const tokenId = log.args && 'tokenId' in log.args ? Number(log.args.tokenId) : -1
      if (tokenId >= 0 && log.transactionHash) txHashMap.set(tokenId, log.transactionHash)
    }
    console.log('[alienkind] fetched', txHashMap.size, 'tx hashes')
  } catch (err) {
    console.warn('[alienkind] getLogs failed (tx hashes unavailable):', err)
  }

  return ids
    .map(i => {
      const msgRes = messageResults[i]
      const ownerRes = ownerResults[i]
      if (msgRes.status !== 'success' || ownerRes.status !== 'success') {
        console.warn('[alienkind] skipping token', i, { msgRes, ownerRes })
        return null
      }
      return {
        id: i,
        raw: msgRes.result as string,
        position: seededPosition(i),
        owner: ownerRes.result as string,
        txHash: txHashMap.get(i) ?? '',
      }
    })
    .filter((s): s is StarData => s !== null)
}

async function fetchStars(): Promise<StarData[]> {
  if (IS_MOCK) {
    console.log('[alienkind] no VITE_FACTORY_ADDRESS set — using mock data')
    return MOCK_STARS
  }
  // When address is configured, ALWAYS use chain data (never fall back to mock)
  return fetchFromChain()
}

const _stars = writable<StarData[]>([])
const _loading = writable(true)
const _newbornId = writable<number | null>(null)

export const stars = { subscribe: _stars.subscribe }
export const starsLoading = { subscribe: _loading.subscribe }
export const newbornId = { subscribe: _newbornId.subscribe }

export function setNewbornId(id: number | null) {
  _newbornId.set(id)
}

export async function refreshStars(): Promise<void> {
  _loading.set(true)
  try {
    const data = await fetchStars()
    _stars.set(data)
  } finally {
    _loading.set(false)
  }
}

refreshStars()
