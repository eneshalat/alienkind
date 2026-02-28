<script lang="ts">
  import { T, useTask } from '@threlte/core'
  import { untrack } from 'svelte'
  import {
    PlaneGeometry,
    SphereGeometry,
    ShaderMaterial,
    MeshBasicMaterial,
    AdditiveBlending,
    DoubleSide,
    Color,
  } from 'three'

  interface Props {
    position: [number, number, number]
    id: number
    born?: boolean
    owned?: boolean
    onclick: (id: number) => void
  }

  let { position, id, born = false, owned = false, onclick }: Props = $props()

  let hovered = $state(false)

  // Animated group scale for birth sequence
  let groupScale = $state(1.0)

  // Non-reactive animation state (driven in useTask)
  let birthProgress = -1.0 // -1 = idle

  const ANIM_DURATION = 3.0 // total seconds: 0→peak→1

  function easeOutCubic(t: number) { return 1 - Math.pow(1 - t, 3) }
  function easeInQuad(t: number)   { return t * t }

  $effect(() => {
    if (born) {
      birthProgress = 0
      groupScale = 0
    }
  })

  // Invisible hit-test sphere — keeps the original click area (radius 12px)
  const hitGeo = new SphereGeometry(12, 8, 8)
  const hitMat = new MeshBasicMaterial({
    transparent: true,
    opacity: 0,
    depthWrite: false,
  })

  // Visual plane — larger than hit sphere to allow glow + chromatic halo to bleed outward
  const visGeo = new PlaneGeometry(80, 80)

  // Per-star seed so flicker phase and spike rotation differ for each star.
  // id is stable for the lifetime of this component (keyed by star.id in the each loop),
  // so reading it outside a reactive context is intentional — silence the warning with untrack.
  const seed = untrack(() => (id * 137.508) % 1.0)

  const visMat = new ShaderMaterial({
    transparent: true,
    blending: AdditiveBlending,
    depthWrite: false,
    side: DoubleSide,
    uniforms: {
      uTime:    { value: 0 },
      uHovered: { value: 0 },
      uOwned:   { value: 0 },
      uSeed:    { value: seed },
      uColor:   { value: new Color(0.45, 0.72, 1.0) },
    },
    vertexShader: /* glsl */`
      varying vec2 vUv;
      void main() {
        vUv = uv;

        // Billboard: move the mesh centre to view space, then add the
        // vertex offset in screen-aligned axes so the plane always faces
        // the camera regardless of orbit angle.
        vec4 worldCenter = modelMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        float scale      = length(modelMatrix[0].xyz); // uniform scale (birth anim)

        vec4 viewCenter  = viewMatrix * worldCenter;
        viewCenter.xy   += position.xy * scale;

        gl_Position = projectionMatrix * viewCenter;
      }
    `,
    fragmentShader: /* glsl */`
      uniform float uTime;
      uniform float uHovered;
      uniform float uOwned;
      uniform float uSeed;
      uniform vec3  uColor;
      varying vec2  vUv;

      #define PI 3.14159265358979

      float hash(float n) { return fract(sin(n) * 43758.5453); }

      float noise(float x) {
        float i = floor(x);
        float f = fract(x);
        float u = f * f * (3.0 - 2.0 * f);
        return mix(hash(i), hash(i + 1.0), u);
      }

      // Hue → RGB (pure HSV with S=1, V=1)
      vec3 hue2rgb(float h) {
        float h6 = fract(h) * 6.0;
        float c  = 1.0 - abs(mod(h6, 2.0) - 1.0);
        if      (h6 < 1.0) return vec3(1.0,   c, 0.0);
        else if (h6 < 2.0) return vec3(  c, 1.0, 0.0);
        else if (h6 < 3.0) return vec3(0.0, 1.0,   c);
        else if (h6 < 4.0) return vec3(0.0,   c, 1.0);
        else if (h6 < 5.0) return vec3(  c, 0.0, 1.0);
        else                return vec3(1.0, 0.0,   c);
      }

      void main() {
        vec2  uv   = vUv - 0.5;
        float dist = length(uv);

        // ── Star body ──────────────────────────────────────────────────
        float t       = uTime + uSeed * 123.456;
        float flicker = 0.65 + 0.25 * noise(t * 1.6) + 0.10 * noise(t * 8.1);

        float core = exp(-dist * 65.0) * 4.5;    // tight bright centre
        float halo = exp(-dist * 11.5) * 0.5;    // soft outer glow

        // 4-point diffraction spikes, rotated per-star
        float angle    = atan(uv.y, uv.x) + uSeed * 1.5708;
        float spikePat = pow(abs(sin(angle * 2.0)), 5.0);
        float spike    = exp(-dist * 34.0) * spikePat * 1.1;

        float brightness = (core + halo + spike) * flicker;
        brightness *= 1.0 + uHovered * 2.2;

        vec3 warmCore = mix(vec3(1.0, 0.92, 0.7), vec3(1.0, 0.98, 0.88), uHovered);
        vec3 col      = uColor * brightness + warmCore * core * flicker * 0.35;
        float alpha   = clamp(brightness * 0.9, 0.0, 1.0);

        // ── Chromatic ownership halo ───────────────────────────────────
        // Only rendered when uOwned > 0 (smoothly fades in/out)
        if (uOwned > 0.001) {
          // Rainbow hue: cycles around the ring + slow global rotation
          float ringAngle = atan(uv.y, uv.x);
          float hue       = ringAngle / (2.0 * PI) + uTime * 0.08 + uSeed;

          // Chromatic aberration: R/G/B at slightly different radii
          float rR = 0.22;
          float rG = 0.20;
          float rB = 0.18;

          float bw = 420.0; // ring sharpness — higher = slimmer
          float ringR = exp(-pow(dist - rR, 2.0) * bw);
          float ringG = exp(-pow(dist - rG, 2.0) * bw);
          float ringB = exp(-pow(dist - rB, 2.0) * bw);

          vec3 rainbow = hue2rgb(hue);

          // Subtle breathing pulse on the halo
          float pulse = 0.75 + 0.25 * noise(uTime * 1.2 + uSeed * 77.0);

          float intensity = uOwned * pulse * 0.22;
          col.r += ringR * rainbow.r * intensity;
          col.g += ringG * rainbow.g * intensity;
          col.b += ringB * rainbow.b * intensity;

          // Ensure halo pixels are visible even where the star is dark
          float haloAlpha = max(ringR, max(ringG, ringB)) * intensity * 0.9;
          alpha = max(alpha, haloAlpha);
        }

        gl_FragColor = vec4(col, alpha);
      }
    `,
  })

  // Drive time, hover, owned, and birth-scale uniforms every frame
  useTask((delta) => {
    visMat.uniforms.uTime.value    += delta
    visMat.uniforms.uHovered.value +=
      ((hovered ? 1.0 : 0.0) - visMat.uniforms.uHovered.value) * 0.12
    visMat.uniforms.uOwned.value   +=
      ((owned  ? 1.0 : 0.0) - visMat.uniforms.uOwned.value)   * 0.06

    if (birthProgress >= 0) {
      birthProgress = Math.min(birthProgress + delta / ANIM_DURATION, 1.0)
      const t = birthProgress

      let s: number
      if (t < 0.5) {
        s = 2.0 * easeOutCubic(t * 2)
      } else {
        s = 2.0 - 1.0 * easeInQuad((t - 0.5) * 2)
      }

      groupScale = s

      if (birthProgress >= 1.0) {
        birthProgress = -1.0
        groupScale = 1.0
      }
    }
  })
</script>

<T.Group {position} scale={[groupScale, groupScale, groupScale]}>
  <!-- Invisible raycasting target — same radius as the original star -->
  <T.Mesh
    geometry={hitGeo}
    material={hitMat}
    onpointerenter={() => { hovered = true }}
    onpointerleave={() => { hovered = false }}
    onclick={() => onclick(id)}
  />

  <!-- Visual shader star — purely cosmetic, no interaction -->
  <T.Mesh geometry={visGeo} material={visMat} />
</T.Group>
