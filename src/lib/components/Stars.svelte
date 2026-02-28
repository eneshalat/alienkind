<script lang="ts">
  import { stars } from '../stores/stars'
  import Star from './Star.svelte'

  interface Props {
    onstarclick: (id: number, raw: string, owner: string, txHash: string) => void
  }

  let { onstarclick }: Props = $props()

  function handleClick(id: number) {
    const star = $stars.find(s => s.id === id)
    if (star) onstarclick(star.id, star.raw, star.owner, star.txHash)
  }
</script>

{#each $stars as star (star.id)}
  <Star
    position={star.position}
    id={star.id}
    onclick={handleClick}
  />
{/each}
