<script lang="ts">
  import { T, useThrelte, useTask } from '@threlte/core'
  import { OrthographicCamera } from 'three'
  import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

  const { size, renderer } = useThrelte()

  const initW = size.current.width
  const initH = size.current.height

  const cam = new OrthographicCamera(
    -initW / 2, initW / 2,
    initH / 2, -initH / 2,
    1, 2000
  )
  cam.position.set(0, 0, 500)
  cam.lookAt(0, 0, 0)

  const controls = new OrbitControls(cam, renderer.domElement)
  controls.target.set(0, 0, 0)
  controls.enableDamping  = true
  controls.dampingFactor  = 0.06
  controls.zoomSpeed      = 1.2
  controls.rotateSpeed    = 0.6
  controls.panSpeed       = 0.8
  controls.screenSpacePanning = true   // pan parallel to screen, not floor
  controls.minZoom        = 0.15
  controls.maxZoom        = 8.0
  controls.mouseButtons   = {
    LEFT:   0,  // rotate  (THREE.MOUSE.ROTATE)
    MIDDLE: 1,  // dolly   (THREE.MOUSE.DOLLY)
    RIGHT:  2,  // pan     (THREE.MOUSE.PAN)
  }

  // Keep frustum bounds in sync when the canvas resizes.
  // OrbitControls owns position/target; we only touch left/right/top/bottom.
  $effect(() => {
    const unsub = size.subscribe(({ width, height }) => {
      cam.left   = -width  / 2
      cam.right  =  width  / 2
      cam.top    =  height / 2
      cam.bottom = -height / 2
      cam.updateProjectionMatrix()
    })
    return () => {
      unsub()
      controls.dispose()
    }
  })

  // OrbitControls needs update() every frame for damping to work
  useTask(() => { controls.update() })
</script>

<T is={cam} makeDefault />
