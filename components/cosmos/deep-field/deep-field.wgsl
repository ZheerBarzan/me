// Deep field: a flight through layered nebula and stars, driven by scroll.
//
// The sky is a stack of depth layers. Scrolling moves the camera forward, so
// every layer drifts toward the viewer and grows; a layer that passes the
// camera wraps back to the far distance. Near layers move further than far
// ones for the same scroll or pointer movement, which is what reads as
// parallax. Fast scrolling stretches the stars into warp streaks, and the
// light warms toward ember near the end of the section, ahead of the
// black hole.

struct Params {
  resolution: vec2f,
  // Pointer, -1..1 from the canvas centre.
  pointer: vec2f,
  // 0..1 progress through the section.
  progress: f32,
  // Smoothed scroll speed, in progress per second.
  velocity: f32,
  time: f32,
  intro: f32,
}

@group(0) @binding(0) var<uniform> params: Params;

const LAYERS = 7;

fn hash21(p: vec2f) -> f32 {
  var q = fract(p * vec2f(123.34, 456.21));
  q += dot(q, q + 45.32);
  return fract(q.x * q.y);
}

fn hash22(p: vec2f) -> vec2f {
  let n = hash21(p);
  return vec2f(n, hash21(p + n));
}

fn noise(p: vec2f) -> f32 {
  let i = floor(p);
  let f = fract(p);
  let u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2f(1.0, 0.0)), u.x),
    mix(hash21(i + vec2f(0.0, 1.0)), hash21(i + vec2f(1.0, 1.0)), u.x),
    u.y
  );
}

fn fbm(p0: vec2f) -> f32 {
  var p = p0;
  var a = 0.5;
  var s = 0.0;
  let rot = mat2x2f(0.8, 0.6, -0.6, 0.8);
  for (var i = 0; i < 4; i++) {
    s += a * noise(p);
    p = rot * p * 2.07 + vec2f(3.1, 1.7);
    a *= 0.5;
  }
  return s;
}

// The site's spectrum, sampled 0..1 (violet → cyan → gold → ember).
fn spectrum(t: f32) -> vec3f {
  let violet = vec3f(0.60, 0.42, 1.0);
  let cyan = vec3f(0.30, 0.76, 1.0);
  let gold = vec3f(1.0, 0.82, 0.30);
  let ember = vec3f(1.0, 0.45, 0.28);
  let x = fract(t) * 3.0;
  if (x < 1.0) {
    return mix(violet, cyan, x);
  }
  if (x < 2.0) {
    return mix(cyan, gold, x - 1.0);
  }
  return mix(gold, ember, x - 2.0);
}

@fragment
fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {
  let res = max(params.resolution, vec2f(1.0));
  let aspect = res.x / res.y;
  let p = (uv - 0.5) * vec2f(aspect, 1.0);
  let r = length(p);
  let radial = p / max(r, 1e-4);

  // Camera travel: scroll is the main engine, time keeps it alive at rest.
  let travel = params.progress * 2.2 + params.time * 0.006;
  let warp = clamp(abs(params.velocity) * 3.0, 0.0, 1.0);
  let warmth = smoothstep(0.55, 1.0, params.progress);

  var color = vec3f(0.0);
  for (var i = 0; i < LAYERS; i++) {
    let fi = f32(i);
    // 0 = far away, 1 = passing the camera.
    let depth = fract(fi / f32(LAYERS) + travel);
    let scale = mix(14.0, 0.7, depth * depth);
    let fade = smoothstep(0.0, 0.25, depth) * smoothstep(1.0, 0.82, depth);

    // Parallax: nearer layers shift further with the pointer.
    let shift = params.pointer * vec2f(-1.0, 1.0) * depth * depth * 0.22;
    let lp = (p + shift) * scale + vec2f(fi * 17.3, fi * 9.1);

    // Nebula: one soft cloud sheet per layer, tinted from the spectrum.
    let cloud = fbm(lp * 0.18 + vec2f(fi * 3.7, params.time * 0.01));
    let density = smoothstep(0.32, 0.9, cloud);
    var tint = spectrum(fi * 0.17 + 0.05);
    tint = mix(tint, vec3f(1.0, 0.5, 0.3), warmth * 0.6);
    color += tint * density * density * fade * 0.38;

    // Stars: one candidate per cell, most cells empty.
    let cell = floor(lp);
    let local = fract(lp) - 0.5;
    let rnd = hash22(cell + fi * 31.0);
    if (rnd.x > 0.68) {
      let offset = (rnd - 0.5) * 0.7;
      var d = local - offset;
      // Warp: stretch along the line from the centre, more for near stars.
      let along = dot(d, radial);
      let across = dot(d, vec2f(-radial.y, radial.x));
      let stretch = 1.0 + warp * depth * 22.0;
      d = vec2f(along / stretch, across);
      let size = mix(0.012, 0.035, rnd.y) * (0.6 + depth);
      let glow = size * size / (dot(d, d) + size * size * 0.15);
      let twinkle = 0.75 + 0.25 * sin(params.time * (1.0 + rnd.y * 3.0) + rnd.x * 40.0);
      let starTint = mix(vec3f(0.85, 0.9, 1.0), spectrum(rnd.y), 0.35);
      color += starTint * glow * fade * twinkle * 0.75;
    }
  }

  // Arrival: a warm glow gathers low in the frame as the section ends.
  let horizon = exp(-length((p - vec2f(0.0, 0.62)) * vec2f(0.8, 2.2)) * 2.2);
  color += vec3f(1.0, 0.48, 0.25) * horizon * warmth * 0.35;

  // Warp tunnel glow while scrolling fast.
  color += spectrum(params.time * 0.05) * warp * 0.04 * smoothstep(0.0, 0.8, r);

  // Tone, vignette and sit it on the page's graphite.
  color = vec3f(1.0) - exp(-color * 1.3);
  color *= smoothstep(1.25, 0.2, r);
  let base = vec3f(0.027, 0.031, 0.039);
  var outColor = base + color * (vec3f(1.0) - base);
  outColor = mix(base, outColor, params.intro);
  outColor += (hash21(uv * res + fract(params.time) * 71.0) - 0.5) * 0.018;
  return vec4f(outColor, 1.0);
}
