<script lang="ts">
  import { starsLoading } from '../stores/stars'
</script>

{#if $starsLoading}
  <div class="stargazing">
    <svg class="throbber" viewBox="0 0 50 50" xmlns="http://www.w3.org/2000/svg">
      <!-- Outer ring -->
      <circle cx="25" cy="25" r="20" fill="none" stroke="rgba(60,80,180,0.15)" stroke-width="2" />
      <!-- Spinning arc -->
      <circle
        cx="25" cy="25" r="20"
        fill="none"
        stroke="rgba(120,160,255,0.7)"
        stroke-width="2"
        stroke-linecap="round"
        stroke-dasharray="30 96"
      />
      <!-- Centre star -->
      <text x="25" y="30" text-anchor="middle" font-size="14" fill="rgba(150,180,255,0.8)">✦</text>
    </svg>
    <p class="label">Stargazing…</p>
  </div>
{/if}

<style>
  .stargazing {
    position: fixed;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 1.25rem;
    pointer-events: none;
    z-index: 10;
  }

  .throbber {
    width: 52px;
    height: 52px;
    animation: spin 1.4s linear infinite;
    filter: drop-shadow(0 0 8px rgba(100, 140, 255, 0.4));
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  .label {
    font-family: 'JetBrains Mono', 'Courier New', monospace;
    font-size: 0.68rem;
    letter-spacing: 0.25em;
    text-transform: uppercase;
    color: rgba(100, 140, 255, 0.5);
    margin: 0;
    animation: pulse 2s ease-in-out infinite;
  }

  @keyframes pulse {
    0%, 100% { opacity: 0.4; }
    50% { opacity: 0.9; }
  }
</style>
