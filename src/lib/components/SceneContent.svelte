<script lang="ts">
  import { T, useThrelte } from '@threlte/core'
  import { interactivity } from '@threlte/extras'
  import { CanvasTexture, FogExp2 } from 'three'
  import PerspCamera from './PerspCamera.svelte'
  import Stars from './Stars.svelte'

  interface Props {
    onstarclick: (id: number, raw: string, owner: string, txHash: string) => void
  }

  let { onstarclick }: Props = $props()

  // Must be called here — as a parent of Stars/T.Mesh — so the plugin
  // context propagates down to all child T.* components.
  interactivity()

  const { scene } = useThrelte()

  // Diagonal gradient skybox: deep violet top-left → deep blue bottom-right
  const bgCanvas = document.createElement('canvas')
  bgCanvas.width  = 512
  bgCanvas.height = 512
  const ctx  = bgCanvas.getContext('2d')!
  const grad = ctx.createLinearGradient(0, 0, 512, 512)
  grad.addColorStop(0,    '#0e0525')  // violet corner
  grad.addColorStop(0.45, '#030115')  // dark centre
  grad.addColorStop(1,    '#010812')  // blue corner
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 512, 512)
  scene.background = new CanvasTexture(bgCanvas)

  scene.fog = new FogExp2(0x030215, 0.002)
</script>

<PerspCamera />

<T.AmbientLight color={0x334466} intensity={1.5} />
<T.PointLight position={[0, 0, 200]} color={0x2244aa} intensity={3} distance={2000} />

<Stars {onstarclick} />
