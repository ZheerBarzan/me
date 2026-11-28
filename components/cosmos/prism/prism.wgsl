// A glass prism splitting a white beam into its spectrum.
//
// Real (if exaggerated) optics: the beam refracts into the glass with a
// wavelength-dependent index (Cauchy's equation), crosses it, and refracts
// out again. Every pixel traces the same handful of rays, so the geometry is
// exact at any resolution; the beams are then drawn as soft lines with a
// little haze and lit dust around them.

struct Params {
  resolution: vec2f,
  // Prism centre and circumradius, in centred space (screen height = 2).
  center: vec2f,
  radius: f32,
  rotation: f32,
  // Slope of the incoming beam (steered by the pointer).
  slope: f32,
  // 0..1 along the left face where the beam enters.
  entry: f32,
  time: f32,
  // 0..1, fades the whole scene in.
  intro: f32,
}

@group(0) @binding(0) var<uniform> params: Params;

const SAMPLES = 24;

fn cross2(a: vec2f, b: vec2f) -> f32 {
  return a.x * b.y - a.y * b.x;
}

fn hash(p: vec2f) -> f32 {
  return fract(sin(dot(p, vec2f(127.1, 311.7))) * 43758.5453);
}

// Smooth visible-spectrum response for a wavelength in micrometres.
fn spectrum(wavelength: f32) -> vec3f {
  let response = (vec3f(wavelength) - vec3f(0.605, 0.540, 0.455)) / vec3f(0.05, 0.042, 0.035);
  return exp(-0.5 * response * response);
}

// Ray (o, d) against segment a-b: (t along the ray, hit?).
fn hitSegment(o: vec2f, d: vec2f, a: vec2f, b: vec2f) -> vec2f {
  let e = b - a;
  let denom = cross2(d, e);
  if (abs(denom) < 1e-6) {
    return vec2f(0.0, 0.0);
  }
  let t = cross2(a - o, e) / denom;
  let u = cross2(a - o, d) / denom;
  if (t > 1e-4 && u >= 0.0 && u <= 1.0) {
    return vec2f(t, 1.0);
  }
  return vec2f(0.0, 0.0);
}

fn outwardNormal(a: vec2f, b: vec2f, center: vec2f) -> vec2f {
  let e = normalize(b - a);
  var n = vec2f(e.y, -e.x);
  if (dot(n, (a + b) * 0.5 - center) < 0.0) {
    n = -n;
  }
  return n;
}

// Distance from p to the segment a-b.
fn segmentDistance(p: vec2f, a: vec2f, b: vec2f) -> f32 {
  let ab = b - a;
  let h = clamp(dot(p - a, ab) / dot(ab, ab), 0.0, 1.0);
  return length(p - a - ab * h);
}

// Distance from p to the ray o + s d (s >= 0), and s itself.
fn rayDistance(p: vec2f, o: vec2f, d: vec2f) -> vec2f {
  let s = max(dot(p - o, d), 0.0);
  return vec2f(length(p - o - d * s), s);
}

// A beam's cross-section: a hot core, a softer body and a wide haze.
fn beam(distance: f32, width: f32) -> f32 {
  let x = distance / width;
  return exp(-x * x) + 0.22 * exp(-distance / (width * 5.0)) + 0.05 * exp(-distance / (width * 30.0));
}

fn triangleDistance(p: vec2f, a: vec2f, b: vec2f, c: vec2f) -> f32 {
  let d = min(segmentDistance(p, a, b), min(segmentDistance(p, b, c), segmentDistance(p, c, a)));
  let s1 = cross2(b - a, p - a);
  let s2 = cross2(c - b, p - b);
  let s3 = cross2(a - c, p - c);
  let inside = (s1 >= 0.0 && s2 >= 0.0 && s3 >= 0.0) || (s1 <= 0.0 && s2 <= 0.0 && s3 <= 0.0);
  return select(d, -d, inside);
}

@fragment
fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {
  let res = max(params.resolution, vec2f(1.0));
  let aspect = res.x / res.y;
  let p = (uv - 0.5) * vec2f(aspect, -1.0) * 2.0;
  let px = 2.0 / res.y;

  // Prism vertices: an equilateral triangle, apex up, slowly breathing.
  let angle = params.rotation + sin(params.time * 0.25) * 0.02;
  let cs = cos(angle);
  let sn = sin(angle);
  let rot = mat2x2f(cs, sn, -sn, cs);
  let c = params.center;
  let r = params.radius;
  let apex = c + rot * vec2f(0.0, r);
  let left = c + rot * vec2f(-0.8660254, -0.5) * r;
  let right = c + rot * vec2f(0.8660254, -0.5) * r;

  // Incoming white beam, aimed at a point on the left face.
  let entryPoint = mix(left, apex, params.entry);
  let incoming = normalize(vec2f(1.0, params.slope));
  let source = entryPoint - incoming * 20.0;
  let nLeft = outwardNormal(left, apex, c);

  var light = vec3f(0.0);
  let intro = params.intro;

  // The white beam before the prism.
  let inDistance = segmentDistance(p, source, entryPoint);
  light += vec3f(1.0, 0.98, 0.96) * beam(inDistance, 0.006 + px) * 1.1;

  // Trace every wavelength through the glass and out the other side.
  var spectral = vec3f(0.0);
  var balance = vec3f(0.0);
  var inside = 0.0;
  var exitGlow = 0.0;
  for (var i = 0; i < SAMPLES; i++) {
    let k = (f32(i) + 0.5) / f32(SAMPLES);
    let wavelength = mix(0.40, 0.70, k);
    let tint = spectrum(wavelength);
    balance += tint;
    // Cauchy's equation, with the dispersion turned up for drama.
    let ior = 1.38 + 0.034 / (wavelength * wavelength);

    let refracted = refract(incoming, nLeft, 1.0 / ior);
    // Where does it leave the glass: the right face or the base?
    let hitRight = hitSegment(entryPoint, refracted, apex, right);
    let hitBase = hitSegment(entryPoint, refracted, left, right);
    var exitPoint = entryPoint;
    var exitNormal = vec2f(0.0);
    if (hitRight.y > 0.5) {
      exitPoint = entryPoint + refracted * hitRight.x;
      exitNormal = outwardNormal(apex, right, c);
    } else if (hitBase.y > 0.5) {
      exitPoint = entryPoint + refracted * hitBase.x;
      exitNormal = outwardNormal(left, right, c);
    } else {
      continue;
    }

    inside += beam(segmentDistance(p, entryPoint, exitPoint), 0.004 + px) / f32(SAMPLES);

    let outgoing = refract(refracted, -exitNormal, ior);
    if (dot(outgoing, outgoing) < 0.5) {
      // Total internal reflection: this colour stays in the glass.
      continue;
    }
    let ray = rayDistance(p, exitPoint, outgoing);
    // Beams widen and dim as they travel, so the fan stays soft far out.
    let width = 0.007 + px + ray.y * 0.018;
    let intensity = beam(ray.x, width) / (1.0 + ray.y * 0.35);
    spectral += tint * intensity;
    exitGlow += exp(-length(p - exitPoint) * 40.0) / f32(SAMPLES);
  }
  // White-balance the spectrum: where every colour overlaps, it reads white.
  light += spectral / max(balance, vec3f(1e-3)) * 1.25;
  light += vec3f(0.85, 0.9, 1.0) * inside * 0.8;

  // Glass: a faint body, bright bevelled edges, a hot spot where light enters.
  let sd = triangleDistance(p, apex, left, right);
  let body = 1.0 - smoothstep(-px, px, sd);
  let edge = exp(-abs(sd) / (0.0025 + px)) * 0.55 + exp(-abs(sd) / 0.03) * 0.08;
  let innerEdge = exp(-abs(sd + 0.025) / (0.002 + px)) * 0.12 * body;
  let gradient = clamp(0.5 + dot(p - c, vec2f(-0.4, 0.8)) / r * 0.5, 0.0, 1.0);
  var glass = vec3f(0.05, 0.055, 0.07) * body * (0.6 + 0.8 * gradient);
  // Chromatic fringe along the edges.
  let fringe = vec3f(
    exp(-abs(sd - 0.004) / (0.003 + px)),
    exp(-abs(sd) / (0.003 + px)),
    exp(-abs(sd + 0.004) / (0.003 + px))
  );
  glass += mix(vec3f(edge), fringe * 0.4, 0.35) + vec3f(innerEdge);
  glass += vec3f(1.0, 0.97, 0.94) * exp(-length(p - entryPoint) * 30.0) * 0.6;
  glass += vec3f(0.9, 0.95, 1.0) * exitGlow * 0.8;

  // Dust drifting through the light.
  let cell = floor((p + vec2f(params.time * 0.012, params.time * 0.004)) * 220.0);
  let speck = step(0.996, hash(cell)) * hash(cell + 7.0);
  let lum = dot(light, vec3f(0.333));

  var color = vec3f(0.027, 0.031, 0.039);
  color += glass;
  color += light;
  color += speck * min(lum, 1.0) * 0.6;

  // Gentle vignette, filmic shoulder, fade-in, grain.
  let vignette = smoothstep(2.4, 0.4, length(p * vec2f(0.6, 1.0)));
  color *= mix(0.75, 1.0, vignette);
  color = vec3f(1.0) - exp(-color * 1.4);
  color = mix(vec3f(0.027, 0.031, 0.039), color, intro);
  color += (hash(uv * res + fract(params.time) * 61.0) - 0.5) * 0.02;
  return vec4f(color, 1.0);
}
