<script lang="ts">
  import { createWalletClient, custom, parseEventLogs } from 'viem'
  import { monadTestnet, publicClient } from '../monad'
  import { STAR_FACTORY_ABI } from '../abi'
  import { encodeBase64 } from '../utils/decode'
  import { refreshStars, setNewbornId } from '../stores/stars'

  const FACTORY_ADDRESS = (import.meta.env.VITE_FACTORY_ADDRESS ?? '0x0000000000000000000000000000000000000000') as `0x${string}`
  const isMock = FACTORY_ADDRESS === '0x0000000000000000000000000000000000000000'

  type Status = 'idle' | 'connecting' | 'pending' | 'success' | 'error'

  let message = $state('')
  let status = $state<Status>('idle')
  let errorMsg = $state('')
  let txHash = $state('')

  const statusLabel: Record<Status, string> = {
    idle: 'Cast to the stars',
    connecting: 'Connecting wallet…',
    pending: 'Waiting for confirmation…',
    success: 'Star born ✦',
    error: 'Failed',
  }

  async function castStar() {
    if (!message.trim() || status === 'pending' || status === 'connecting') return

    const eth = (window as any).ethereum
    if (!eth) {
      errorMsg = 'No browser wallet detected'
      status = 'error'
      setTimeout(() => { status = 'idle' }, 4000)
      return
    }

    try {
      status = 'connecting'
      const walletClient = createWalletClient({
        chain: monadTestnet,
        transport: custom(eth),
      })

      const [address] = await walletClient.requestAddresses()

      status = 'pending'
      const hash = await walletClient.writeContract({
        address: FACTORY_ADDRESS,
        abi: STAR_FACTORY_ABI,
        functionName: 'castStar',
        args: [encodeBase64(message.trim())],
        account: address,
      })

      txHash = hash
      const receipt = await publicClient.waitForTransactionReceipt({ hash })

      // Parse StarBorn event to get the new token ID
      const logs = parseEventLogs({ abi: STAR_FACTORY_ABI, eventName: 'StarBorn', logs: receipt.logs })
      const mintedId = logs[0]?.args?.tokenId !== undefined ? Number(logs[0].args.tokenId) : null
      if (mintedId !== null) setNewbornId(mintedId)

      message = ''
      status = 'success'
      await refreshStars()
      // Clear newborn after animation finishes (~5s)
      setTimeout(() => { setNewbornId(null) }, 5000)
      setTimeout(() => { status = 'idle'; txHash = '' }, 4000)
    } catch (err: unknown) {
      const e = err as { shortMessage?: string; message?: string }
      errorMsg = e?.shortMessage ?? e?.message ?? 'Transaction failed'
      status = 'error'
      setTimeout(() => { status = 'idle' }, 4000)
    }
  }

  function handleKeydown(e: KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      castStar()
    }
  }

  let busy = $derived(status === 'connecting' || status === 'pending')
</script>

<div class="cast-panel" class:has-message={message.length > 0}>
  {#if isMock}
    <p class="mock-notice">Deploy contract to enable casting</p>
  {:else}
    <div class="input-row">
      <textarea
        placeholder="Leave a message in the stars…"
        bind:value={message}
        onkeydown={handleKeydown}
        disabled={busy}
        rows={2}
        maxlength={500}
      ></textarea>
      <button
        onclick={castStar}
        disabled={busy || !message.trim()}
        class:busy
        class:success={status === 'success'}
        class:error={status === 'error'}
        aria-label="Cast star"
      >
        {#if busy}
          <span class="spinner"></span>
        {:else if status === 'success'}
          ✦
        {:else if status === 'error'}
          ✕
        {:else}
          ↑
        {/if}
      </button>
    </div>

    <div class="status-row">
      {#if status !== 'idle'}
        <span class="status-text" class:error={status === 'error'} class:success={status === 'success'}>
          {statusLabel[status]}
          {#if status === 'error'}&nbsp;— {errorMsg}{/if}
        </span>
      {/if}
      {#if txHash}
        <a
          class="tx-link"
          href={`https://testnet.monadexplorer.com/tx/${txHash}`}
          target="_blank"
          rel="noopener noreferrer"
        >view tx ↗</a>
      {/if}
    </div>
  {/if}
</div>

<style>
  .cast-panel {
    position: fixed;
    bottom: 1.5rem;
    right: 1.5rem;
    width: 320px;
    z-index: 50;
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  }

  .input-row {
    display: flex;
    gap: 0.5rem;
    align-items: flex-end;
  }

  textarea {
    flex: 1;
    background: rgba(5, 5, 20, 0.85);
    border: 1px solid rgba(80, 120, 255, 0.25);
    border-radius: 4px;
    color: rgba(200, 220, 255, 0.9);
    font-family: 'JetBrains Mono', 'Courier New', monospace;
    font-size: 0.8rem;
    line-height: 1.5;
    padding: 0.6rem 0.75rem;
    resize: none;
    outline: none;
    transition: border-color 0.2s, box-shadow 0.2s;
    backdrop-filter: blur(6px);
  }

  textarea::placeholder {
    color: rgba(100, 130, 200, 0.4);
  }

  textarea:focus {
    border-color: rgba(100, 150, 255, 0.5);
    box-shadow: 0 0 12px rgba(80, 100, 255, 0.15);
  }

  textarea:disabled {
    opacity: 0.5;
  }

  button {
    flex-shrink: 0;
    width: 2.5rem;
    height: 2.5rem;
    background: rgba(40, 60, 180, 0.7);
    border: 1px solid rgba(100, 140, 255, 0.4);
    border-radius: 4px;
    color: rgba(200, 220, 255, 0.9);
    font-size: 1.1rem;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background 0.2s, border-color 0.2s, box-shadow 0.2s;
    backdrop-filter: blur(6px);
  }

  button:hover:not(:disabled) {
    background: rgba(60, 90, 220, 0.8);
    box-shadow: 0 0 14px rgba(80, 120, 255, 0.3);
  }

  button:disabled {
    opacity: 0.4;
    cursor: default;
  }

  button.success {
    background: rgba(30, 100, 60, 0.7);
    border-color: rgba(80, 200, 120, 0.5);
    color: #7dffb0;
  }

  button.error {
    background: rgba(120, 30, 30, 0.7);
    border-color: rgba(255, 80, 80, 0.4);
    color: #ff9090;
  }

  .status-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: 1rem;
    padding: 0 0.1rem;
  }

  .status-text {
    font-family: 'JetBrains Mono', 'Courier New', monospace;
    font-size: 0.65rem;
    letter-spacing: 0.08em;
    color: rgba(120, 160, 255, 0.7);
  }

  .status-text.error {
    color: rgba(255, 120, 120, 0.8);
  }

  .status-text.success {
    color: rgba(100, 220, 140, 0.8);
  }

  .tx-link {
    font-family: 'JetBrains Mono', 'Courier New', monospace;
    font-size: 0.65rem;
    color: rgba(100, 150, 255, 0.6);
    text-decoration: none;
    letter-spacing: 0.05em;
  }

  .tx-link:hover {
    color: rgba(150, 190, 255, 0.9);
  }

  .mock-notice {
    font-family: 'JetBrains Mono', 'Courier New', monospace;
    font-size: 0.65rem;
    color: rgba(100, 120, 180, 0.4);
    text-align: right;
    margin: 0;
    letter-spacing: 0.1em;
  }

  /* Loading spinner */
  .spinner {
    width: 14px;
    height: 14px;
    border: 2px solid rgba(150, 180, 255, 0.2);
    border-top-color: rgba(150, 180, 255, 0.9);
    border-radius: 50%;
    animation: spin 0.7s linear infinite;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }
</style>
