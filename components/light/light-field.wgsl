// Light field: a slow, domain-warped silk of light behind the page.
// Two warps of fractal noise give the flow; a banding term turns it into
// ribbons; the pointer bends the field and leaves a soft lens of light.

struct Params {
  resolution: vec2f,
  // Pointer in uv space (top-left origin), smoothed on the CPU.
  pointer: vec2f,
  // Where the light gathers, in centred, aspect-corrected space.
  focus: vec2f,
  time: f32,
  // 0..1, how much the pointer is moving right now.
  energy: f32,
  // 0..1, how strongly the field fades out toward the bottom edge.
  fade: f32,
  // 0..1, overall brightness.
  gain: f32,
}

@group(0) @binding(0) var<uniform> params: Params;

fn hash(p: vec2f) -> f32 {
  let h = dot(p, vec2f(127.1, 311.7));
  return fract(sin(h) * 43758.5453123);
}

fn noise(p: vec2f) -> f32 {
  let i = floor(p);
  let f = fract(p);
  let u = f * f * (3.0 - 2.0 * f);
  let a = hash(i);
  let b = hash(i + vec2f(1.0, 0.0));
  let c = hash(i + vec2f(0.0, 1.0));
  let d = hash(i + vec2f(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

fn fbm(p0: vec2f) -> f32 {
  var p = p0;
  var amplitude = 0.5;
  var sum = 0.0;
  let rot = mat2x2f(0.8, 0.6, -0.6, 0.8);
  for (var i = 0; i < 5; i++) {
    sum += amplitude * noise(p);
    p = rot * p * 2.03 + vec2f(1.7, 9.2);
    amplitude *= 0.5;
  }
  return sum;
}

@fragment
fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {
  let res = max(params.resolution, vec2f(1.0));
  let aspect = res.x / res.y;
  var p = (uv - 0.5) * vec2f(aspect, 1.0);
  let t = params.time * 0.055;

  // Pointer lens: pushes the field outward around the cursor.
  let m = (params.pointer - 0.5) * vec2f(aspect, 1.0);
  let toPointer = p - m;
  let lens = exp(-dot(toPointer, toPointer) * 7.0);
  p += toPointer * lens * (0.08 + 0.22 * params.energy);

  let s = p * 1.55;
  let q = vec2f(fbm(s + vec2f(0.0, t)), fbm(s + vec2f(5.2, 1.3) - t));
  let r = vec2f(
    fbm(s + 3.2 * q + vec2f(1.7, 9.2) + 0.7 * t),
    fbm(s + 3.2 * q + vec2f(8.3, 2.8) - 0.5 * t)
  );
  let f = fbm(s + 3.6 * r);

  // Ribbons: thin bright bands riding the warped field.
  let bands = 0.5 + 0.5 * sin(f * 10.0 + r.x * 5.0 - params.time * 0.22);
  let ribbon = pow(bands, 7.0) * smoothstep(0.3, 0.85, f);

  // Palette: indigo into cyan, with a warm ember where the warp folds.
  let indigo = vec3f(0.30, 0.24, 0.96);
  let violet = vec3f(0.62, 0.30, 0.98);
  let cyan = vec3f(0.18, 0.86, 0.96);
  let ember = vec3f(1.0, 0.48, 0.30);
  var tint = mix(indigo, violet, smoothstep(0.2, 0.8, q.x));
  tint = mix(tint, cyan, smoothstep(0.55, 1.0, q.y * 1.2) * 0.85);
  tint = mix(tint, ember, smoothstep(0.62, 0.95, r.x) * 0.55);

  var light = tint * (f * f * f * 2.1) + tint * ribbon * 1.3 + vec3f(1.0) * pow(ribbon, 3.0) * 0.4;

  // Gather the light toward the focus point so text elsewhere stays calm.
  let gather = smoothstep(1.3, 0.0, length(p - params.focus));
  light *= gather * gather;

  // Pointer glow.
  light += cyan * lens * (0.05 + 0.18 * params.energy);

  // Fade into the page toward the bottom edge.
  light *= mix(1.0, smoothstep(1.0, 0.45, uv.y), params.fade);
  light *= params.gain;

  // Filmic shoulder, then sit it on the page's graphite.
  light = vec3f(1.0) - exp(-light * 1.35);
  let base = vec3f(0.027, 0.031, 0.039);
  var color = base + light * (vec3f(1.0) - base);

  // Fine grain, so the gradients never band.
  let grain = hash(uv * res + fract(params.time) * 97.0) - 0.5;
  color += vec3f(grain * 0.03);

  return vec4f(color, 1.0);
}
