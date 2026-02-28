<script lang="ts">
  interface Props {
    onclose: () => void
  }

  let { onclose }: Props = $props()

  const slides = [
    {
      symbol:   '✦',
      subtitle: 'ORIGIN',
      title:    'A Message in the Void',
      body:     'alienkind was born from a simple question —\n\nWhat if strangers could leave messages sealed in starlight, permanent and immutable, drifting through the blockchain forever?\n\nEvery light you see was cast by someone real.',
    },
    {
      symbol:   '⊕',
      subtitle: 'PROTOCOL',
      title:    'How It Works',
      body:     'Every star is a message minted as an NFT on the Monad blockchain.\n\nClick any star to intercept its signal.\nHover over the panel to watch the alien cipher dissolve into human language.\n\nOwner addresses and transaction hashes are sealed on-chain.',
    },
    {
      symbol:   '∇',
      subtitle: 'TRANSMISSION',
      title:    'Cast Your Signal',
      body:     'Use the panel in the corner to write your own message and cast it into the void.\n\nIt will be minted as your NFT — a glowing star in this field for as long as the chain endures.\n\nWhat will you leave behind?',
    },
  ] as const

  let current = $state(0)
  const isFirst = $derived(current === 0)
  const isLast  = $derived(current === slides.length - 1)

  function next() {
    if (isLast) { onclose(); return }
    current++
  }

  function prev() {
    if (!isFirst) current--
  }

  function goTo(i: number) {
    current = i
  }

  function handleKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape')                      { onclose(); return }
    if (e.key === 'ArrowRight' || e.key === 'Enter') { next();    return }
    if (e.key === 'ArrowLeft')                   { prev();    return }
  }
</script>

<svelte:window onkeydown={handleKeydown} />

<div
  class="overlay"
  role="dialog"
  aria-modal="true"
  tabindex="-1"
  onclick={onclose}
  onkeydown={() => {}}
>
  <div
    class="panel"
    role="presentation"
    onclick={(e) => e.stopPropagation()}
    onkeydown={(e) => e.stopPropagation()}
  >
    <button class="close-btn" onclick={onclose} aria-label="Close">✕</button>

    {#key current}
      <div class="slide">
        <div class="slide-symbol">{slides[current].symbol}</div>
        <div class="slide-subtitle">{slides[current].subtitle}</div>
        <h2 class="slide-title">{slides[current].title}</h2>
        <p class="slide-body">{slides[current].body}</p>
      </div>
    {/key}

    <div class="footer">
      <div class="dots">
        {#each slides as _, i}
          <button
            class="dot"
            class:active={i === current}
            onclick={() => goTo(i)}
            aria-label={`Go to slide ${i + 1}`}
          ></button>
        {/each}
      </div>

      <div class="nav">
        <button
          class="nav-btn"
          onclick={prev}
          disabled={isFirst}
        >← prev</button>
        <button class="nav-btn primary" onclick={next}>
          {isLast ? 'close ✕' : 'next →'}
        </button>
      </div>
    </div>
  </div>
</div>

<style>
  .overlay {
    position: fixed;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(0, 0, 8, 0.82);
    backdrop-filter: blur(6px);
    z-index: 200;
    animation: fadeIn 0.2s ease;
  }

  @keyframes fadeIn {
    from { opacity: 0; }
    to   { opacity: 1; }
  }

  .panel {
    position: relative;
    max-width: 480px;
    width: 90%;
    padding: 2.5rem 2rem 1.75rem;
    background: rgba(4, 4, 18, 0.95);
    border: 1px solid rgba(80, 140, 255, 0.25);
    border-radius: 4px;
    box-shadow:
      0 0 60px rgba(60, 100, 255, 0.15),
      inset 0 0 80px rgba(0, 0, 30, 0.4);
    animation: slideUp 0.25s ease;
  }

  @keyframes slideUp {
    from { transform: translateY(16px); opacity: 0; }
    to   { transform: translateY(0);    opacity: 1; }
  }

  .close-btn {
    position: absolute;
    top: 0.75rem;
    right: 0.75rem;
    background: none;
    border: none;
    color: rgba(120, 140, 200, 0.5);
    font-size: 1rem;
    cursor: pointer;
    padding: 0.25rem 0.5rem;
    line-height: 1;
    transition: color 0.2s;
  }

  .close-btn:hover { color: rgba(160, 190, 255, 1); }

  .slide {
    animation: slideFade 0.25s ease;
    min-height: 220px;
  }

  @keyframes slideFade {
    from { opacity: 0; transform: translateX(10px); }
    to   { opacity: 1; transform: translateX(0); }
  }

  .slide-symbol {
    font-size: 2rem;
    color: rgba(100, 150, 255, 0.7);
    margin-bottom: 0.5rem;
    filter: drop-shadow(0 0 8px rgba(100, 140, 255, 0.5));
  }

  .slide-subtitle {
    font-family: 'JetBrains Mono', 'Courier New', monospace;
    font-size: 0.6rem;
    letter-spacing: 0.3em;
    text-transform: uppercase;
    color: rgba(80, 120, 255, 0.45);
    margin-bottom: 0.5rem;
  }

  .slide-title {
    font-family: 'JetBrains Mono', 'Courier New', monospace;
    font-size: 1rem;
    font-weight: 400;
    letter-spacing: 0.06em;
    color: rgba(180, 210, 255, 0.9);
    margin: 0 0 1.1rem;
  }

  .slide-body {
    font-family: 'JetBrains Mono', 'Courier New', monospace;
    font-size: 0.72rem;
    line-height: 1.85;
    color: rgba(120, 160, 255, 0.65);
    margin: 0;
    white-space: pre-line;
  }

  .footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 1.75rem;
    padding-top: 1rem;
    border-top: 1px solid rgba(80, 110, 255, 0.12);
  }

  .dots {
    display: flex;
    gap: 0.4rem;
    align-items: center;
  }

  .dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: rgba(80, 120, 255, 0.25);
    border: none;
    padding: 0;
    cursor: pointer;
    transition: background 0.2s, transform 0.2s;
  }

  .dot.active {
    background: rgba(120, 170, 255, 0.8);
    transform: scale(1.3);
  }

  .nav {
    display: flex;
    gap: 0.5rem;
  }

  .nav-btn {
    background: none;
    border: 1px solid rgba(80, 120, 255, 0.25);
    color: rgba(100, 140, 255, 0.6);
    font-family: 'JetBrains Mono', 'Courier New', monospace;
    font-size: 0.65rem;
    letter-spacing: 0.1em;
    padding: 0.3rem 0.7rem;
    cursor: pointer;
    transition: color 0.2s, border-color 0.2s;
  }

  .nav-btn:disabled {
    opacity: 0.25;
    cursor: default;
  }

  .nav-btn:not(:disabled):hover {
    color: rgba(160, 200, 255, 0.9);
    border-color: rgba(120, 160, 255, 0.5);
  }

  .nav-btn.primary {
    border-color: rgba(100, 150, 255, 0.4);
    color: rgba(130, 180, 255, 0.8);
  }

  .nav-btn.primary:hover {
    color: rgba(180, 210, 255, 1);
    border-color: rgba(150, 190, 255, 0.7);
  }
</style>
