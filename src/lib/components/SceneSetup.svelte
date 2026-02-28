<script lang="ts">
  import { useThrelte } from '@threlte/core'
  import { interactivity } from '@threlte/extras'
  import { Color, FogExp2 } from 'three'

  const { scene } = useThrelte()

  scene.background = new Color(0x010108)
  scene.fog = new FogExp2(0x010108, 0.008)

  interactivity()
</script>
