<script lang="ts">
  import Scene from './lib/components/Scene.svelte'
  import MessageOverlay from './lib/components/MessageOverlay.svelte'
  import CastStar from './lib/components/CastStar.svelte'
  import Stargazing from './lib/components/Stargazing.svelte'
  import HelpButton from './lib/components/HelpButton.svelte'
  import type { StarData } from './lib/stores/stars'

  let selected = $state<StarData | null>(null)

  function handleStarClick(id: number, raw: string, owner: string, txHash: string) {
    selected = { id, raw, owner, txHash, position: [0, 0, 0] }
  }

  function handleClose() {
    selected = null
  }
</script>

<Scene onstarclick={handleStarClick} />
<Stargazing />

{#if selected}
  <MessageOverlay
    raw={selected.raw}
    owner={selected.owner}
    txHash={selected.txHash}
    onclose={handleClose}
  />
{/if}

<CastStar />
<HelpButton />
