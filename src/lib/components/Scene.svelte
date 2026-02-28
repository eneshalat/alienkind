<script lang="ts">
  import { Canvas } from '@threlte/core'
  import SceneContent from './SceneContent.svelte'

  interface Props {
    onstarclick: (id: number, raw: string, owner: string, txHash: string) => void
  }

  let { onstarclick }: Props = $props()
</script>

<div class="canvas-wrap">
  <Canvas>
    <SceneContent {onstarclick} />
  </Canvas>
</div>

<style>
  .canvas-wrap {
    position: fixed;
    inset: 0;
    width: 100vw;
    height: 100vh;
  }
</style>
