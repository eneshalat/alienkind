<script lang="ts">
  import { T } from '@threlte/core'
  import { MeshStandardMaterial, SphereGeometry, Color } from 'three'

  interface Props {
    position: [number, number, number]
    id: number
    onclick: (id: number) => void
  }

  let { position, id, onclick }: Props = $props()

  let hovered = $state(false)
  let scale = $derived(hovered ? 1.5 : 1.0)

  // In pixel-space world coords: radius ~12px looks like a good star
  const geo = new SphereGeometry(12, 16, 16)
  const mat = new MeshStandardMaterial({
    color: new Color(0.5, 0.7, 1.0),
    emissive: new Color(0.2, 0.4, 1.0),
    emissiveIntensity: 1.5,
    roughness: 0.2,
    metalness: 0.0,
  })

  $effect(() => {
    mat.emissiveIntensity = hovered ? 4.0 : 1.5
  })
</script>

<T.Group {position}>
  <T.Mesh
    geometry={geo}
    material={mat}
    scale={[scale, scale, scale]}
    onpointerenter={() => { hovered = true }}
    onpointerleave={() => { hovered = false }}
    onclick={() => onclick(id)}
  />

  <T.PointLight
    color={hovered ? 0xaaccff : 0x4466cc}
    intensity={hovered ? 80 : 25}
    distance={150}
    decay={2}
  />
</T.Group>
