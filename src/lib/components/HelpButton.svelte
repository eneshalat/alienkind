<script lang="ts">
  import HelpSlideshow from './HelpSlideshow.svelte'

  let open = $state(false)
</script>

{#if open}
  <HelpSlideshow onclose={() => { open = false }} />
{/if}

<button
  class="help-btn"
  onclick={() => { open = true }}
  aria-label="About alienkind"
>?</button>

<style>
  .help-btn {
    position: fixed;
    top: 1rem;
    left: 1rem;
    background: none;
    border: 1px solid rgba(80, 120, 255, 0.28);
    color: rgba(100, 145, 255, 0.55);
    font-family: 'JetBrains Mono', 'Courier New', monospace;
    font-size: 0.72rem;
    letter-spacing: 0.08em;
    padding: 0.28rem 0.55rem;
    cursor: pointer;
    z-index: 50;
    transition: color 0.2s, border-color 0.2s, box-shadow 0.2s;
    line-height: 1;
  }

  .help-btn:hover {
    color: rgba(160, 200, 255, 0.95);
    border-color: rgba(130, 170, 255, 0.55);
    box-shadow: 0 0 12px rgba(100, 150, 255, 0.15);
  }
</style>
