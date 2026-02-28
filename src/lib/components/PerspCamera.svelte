<script lang="ts">
  import { T, useThrelte, useTask } from '@threlte/core'
  import { PerspectiveCamera } from 'three'
  import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

  const { size, renderer } = useThrelte()

  const cam = new PerspectiveCamera(
    65,
    size.current.width / size.current.height,
    1,
    5000
  )
  cam.position.set(0, 0, 800)
  cam.lookAt(0, 0, 0)

  const controls = new OrbitControls(cam, renderer.domElement)
  controls.target.set(0, 0, 0)
  controls.enableDamping  = true
  controls.dampingFactor  = 0.06
  controls.zoomSpeed      = 1.2
  controls.rotateSpeed    = 0.6
  controls.panSpeed       = 0.8
  controls.screenSpacePanning = true
  controls.minDistance    = 50
  controls.maxDistance    = 4000
  controls.mouseButtons   = {
    LEFT:   0,  // rotate
    MIDDLE: 1,  // dolly
    RIGHT:  2,  // pan
  }

  $effect(() => {
    const unsub = size.subscribe(({ width, height }) => {
      cam.aspect = width / height
      cam.updateProjectionMatrix()
    })
    return () => {
      unsub()
      controls.dispose()
    }
  })

  useTask(() => { controls.update() })
</script>

<T is={cam} makeDefault />
