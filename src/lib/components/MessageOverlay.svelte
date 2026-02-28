<script lang="ts">
  import { decodeBase64 } from '../utils/decode'

  interface Props {
    raw: string
    owner: string
    txHash: string
    onclose: () => void
  }

  let { raw, owner, txHash, onclose }: Props = $props()

  const isMock = $derived(owner === '0x0000000000000000000000000000000000000000')
  const shortAddr = (addr: string) => addr ? `${addr.slice(0, 6)}…${addr.slice(-4)}` : ''
  const explorerBase = 'https://testnet.monadexplorer.com'

  const ALIEN_CHARS = '⌘⌥⎋⊕⊗⋈⋉⋊⋋∇∆∫∮∯∰∱∲∳∴∵∶∷∸⊙⊚⊛⊜⊝⌬⌭⌮⌯⌰⌱⌲⌳'

  const text = $derived(decodeBase64(raw))
  let revealed = $state<boolean[]>([])
  let displayChars = $state<string[]>([])
  let scrambleIntervals: ReturnType<typeof setInterval>[] = []

  function scrambleChar(): string {
    return ALIEN_CHARS[Math.floor(Math.random() * ALIEN_CHARS.length)]
  }

  $effect(() => {
    const t = text
    revealed = Array(t.length).fill(false)
    displayChars = [...t].map(c => (c === ' ' ? ' ' : scrambleChar()))
    return () => {
      scrambleIntervals.forEach(clearInterval)
      scrambleIntervals = []
    }
  })

  // Scramble animation loop
  $effect(() => {
    const t = text
    if (!t.length) return

    const scrambleLoop = setInterval(() => {
      displayChars = displayChars.map((c, i) => {
        if (revealed[i] || t[i] === ' ') return t[i]
        return scrambleChar()
      })
    }, 80)

    scrambleIntervals.push(scrambleLoop)
    return () => clearInterval(scrambleLoop)
  })

  function startReveal() {
    const t = text
    let i = 0
    const revealInterval = setInterval(() => {
      if (i >= t.length) {
        clearInterval(revealInterval)
        return
      }
      revealed[i] = true
      displayChars[i] = t[i]
      i++
    }, 50)
    scrambleIntervals.push(revealInterval)
  }

  function handleKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') onclose()
  }
</script>

<svelte:window onkeydown={handleKeydown} />

<div
  class="overlay"
  role="dialog"
  aria-modal="true"
  tabindex="-1"
  onclick={onclose}
  onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') onclose() }}
>
  <div
    class="panel"
    role="presentation"
    onclick={(e) => e.stopPropagation()}
    onkeydown={(e) => e.stopPropagation()}
    onpointerenter={startReveal}
  >
    <button class="close-btn" onclick={onclose} aria-label="Close">✕</button>

    <div class="header">
      <span class="star-icon">✦</span>
      <span class="title">Signal Received</span>
    </div>

    <div class="message-area">
      {#each displayChars as char, i}
        <span class:revealed={revealed[i]} class:space={text[i] === ' '}>
          {char}
        </span>
      {/each}
    </div>

    <p class="hint">hover to decrypt</p>

    {#if !isMock}
      <div class="meta">
        <div class="meta-row">
          <span class="meta-label">owner</span>
          <a
            class="meta-value address"
            href={`${explorerBase}/address/${owner}`}
            target="_blank"
            rel="noopener noreferrer"
            title={owner}
          >{shortAddr(owner)}</a>
        </div>
        {#if txHash}
          <div class="meta-row">
            <span class="meta-label">tx</span>
            <a
              class="meta-value"
              href={`${explorerBase}/tx/${txHash}`}
              target="_blank"
              rel="noopener noreferrer"
              title={txHash}
            >{shortAddr(txHash)}</a>
          </div>
        {/if}
      </div>
    {/if}
  </div>
</div>

<style>
  .overlay {
    position: fixed;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(0, 0, 5, 0.75);
    backdrop-filter: blur(4px);
    z-index: 100;
    animation: fadeIn 0.2s ease;
  }

  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  .panel {
    position: relative;
    max-width: 480px;
    width: 90%;
    padding: 2rem;
    background: rgba(5, 5, 20, 0.92);
    border: 1px solid rgba(80, 150, 255, 0.3);
    border-radius: 4px;
    box-shadow:
      0 0 40px rgba(80, 100, 255, 0.2),
      inset 0 0 60px rgba(0, 0, 30, 0.5);
    animation: slideIn 0.25s ease;
  }

  @keyframes slideIn {
    from { transform: translateY(12px); opacity: 0; }
    to { transform: translateY(0); opacity: 1; }
  }

  .close-btn {
    position: absolute;
    top: 0.75rem;
    right: 0.75rem;
    background: none;
    border: none;
    color: rgba(150, 160, 200, 0.6);
    font-size: 1rem;
    cursor: pointer;
    padding: 0.25rem 0.5rem;
    line-height: 1;
    transition: color 0.2s;
  }

  .close-btn:hover {
    color: rgba(150, 180, 255, 1);
  }

  .header {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 1.25rem;
    border-bottom: 1px solid rgba(80, 100, 255, 0.15);
    padding-bottom: 0.75rem;
  }

  .star-icon {
    color: #7090ff;
    font-size: 1.1rem;
  }

  .title {
    font-family: 'JetBrains Mono', 'Courier New', monospace;
    font-size: 0.7rem;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: rgba(100, 140, 255, 0.7);
  }

  .message-area {
    font-family: 'JetBrains Mono', 'Courier New', monospace;
    font-size: 1.1rem;
    line-height: 1.7;
    color: rgba(80, 120, 255, 0.8);
    min-height: 4rem;
    word-break: break-word;
  }

  .message-area span {
    display: inline;
    transition: color 0.15s, text-shadow 0.15s;
  }

  .message-area span.revealed {
    color: rgba(200, 220, 255, 0.95);
    text-shadow: 0 0 8px rgba(150, 180, 255, 0.6);
  }

  .message-area span.space {
    display: inline-block;
    width: 0.4em;
  }

  .hint {
    margin: 1rem 0 0;
    font-size: 0.68rem;
    letter-spacing: 0.15em;
    text-transform: uppercase;
    color: rgba(80, 100, 200, 0.4);
    text-align: right;
    font-family: 'JetBrains Mono', 'Courier New', monospace;
  }

  .meta {
    margin-top: 1.25rem;
    padding-top: 0.75rem;
    border-top: 1px solid rgba(80, 100, 255, 0.1);
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
  }

  .meta-row {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  .meta-label {
    font-family: 'JetBrains Mono', 'Courier New', monospace;
    font-size: 0.6rem;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: rgba(80, 100, 200, 0.4);
    width: 2.5rem;
    flex-shrink: 0;
  }

  .meta-value {
    font-family: 'JetBrains Mono', 'Courier New', monospace;
    font-size: 0.72rem;
    color: rgba(120, 160, 255, 0.6);
    text-decoration: none;
    letter-spacing: 0.03em;
    transition: color 0.15s;
  }

  .meta-value:hover {
    color: rgba(160, 200, 255, 0.9);
  }

  .meta-value.address {
    font-size: 0.75rem;
  }
</style>
