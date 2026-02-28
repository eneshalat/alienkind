<script lang="ts">
  import { T, useThrelte } from '@threlte/core'
  import { OrthographicCamera } from 'three'

  const { size } = useThrelte()

  // Initialise with current canvas size
  const initW = size.current.width
  const initH = size.current.height

  const cam = new OrthographicCamera(
    -initW / 2, initW / 2,
    initH / 2, -initH / 2,
    1, 1000
  )
  cam.position.set(0, 0, 100)
  cam.lookAt(0, 0, 0)

  // Keep bounds in sync on resize
  $effect(() => {
    const unsub = size.subscribe(({ width, height }) => {
      cam.left = -width / 2
      cam.right = width / 2
      cam.top = height / 2
      cam.bottom = -height / 2
      cam.updateProjectionMatrix()
    })
    return unsub
  })
</script>

<T is={cam} makeDefault />
