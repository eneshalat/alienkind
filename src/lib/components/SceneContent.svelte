<script lang="ts">
  import { T, useThrelte } from '@threlte/core'
  import { interactivity } from '@threlte/extras'
  import { Color, FogExp2 } from 'three'
  import OrthoCamera from './OrthoCamera.svelte'
  import Stars from './Stars.svelte'

  interface Props {
    onstarclick: (id: number, raw: string, owner: string, txHash: string) => void
  }

  let { onstarclick }: Props = $props()

  // Must be called here — as a parent of Stars/T.Mesh — so the plugin
  // context propagates down to all child T.* components.
  interactivity()

  const { scene } = useThrelte()
  scene.background = new Color(0x010108)
  scene.fog = new FogExp2(0x010108, 0.003)
</script>

<OrthoCamera />

<T.AmbientLight color={0x334466} intensity={1.5} />
<T.PointLight position={[0, 0, 200]} color={0x2244aa} intensity={3} distance={2000} />

<Stars {onstarclick} />
