<script lang="ts">
  import { viewerAddress, connect } from '../wallet'
  import HelpButton from './HelpButton.svelte'

  const shortAddr = $derived($viewerAddress
    ? $viewerAddress.slice(0, 6) + '...' + $viewerAddress.slice(-4)
    : '')
</script>

<div class="top-bar">
  <div class="left-group">
    <div class="brand">alienkind</div>
    <HelpButton />
  </div>

  <div class="right-group">
    {#if $viewerAddress}
      <button class="wallet-btn connected" onclick={connect} title="Change Wallet">
        {shortAddr}
      </button>
    {:else}
      <button class="wallet-btn" onclick={connect}>
        Connect Wallet
      </button>
    {/if}
  </div>
</div>

<style>
  .top-bar {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    height: 3.5rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 1.5rem;
    pointer-events: none; /* Let clicks pass through to the 3D scene */
    z-index: 100;
  }

  .left-group, .right-group {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    pointer-events: auto; /* Re-enable clicks for buttons */
  }

  .brand {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.85rem;
    font-weight: 500;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: rgba(160, 200, 255, 0.85);
    background: rgba(15, 20, 45, 0.45);
    border: 1px solid rgba(80, 120, 255, 0.25);
    padding: 0.4rem 0.85rem;
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
  }

  .wallet-btn {
    background: rgba(15, 20, 45, 0.45);
    border: 1px solid rgba(80, 120, 255, 0.25);
    color: rgba(160, 200, 255, 0.8);
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.75rem;
    padding: 0.4rem 0.85rem;
    cursor: pointer;
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    transition: all 0.2s ease;
  }

  .wallet-btn:hover {
    color: rgba(160, 200, 255, 1);
    border-color: rgba(100, 150, 255, 0.5);
    background: rgba(25, 35, 75, 0.6);
  }

  .wallet-btn.connected {
    color: #88ffcc;
    border-color: rgba(136, 255, 204, 0.3);
  }
</style>
