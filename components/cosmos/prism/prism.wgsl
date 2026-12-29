// Draw the prism and its beams from the 24 shared optical paths.
import { Params, SAMPLES, cross2, prismGeometry } from "./geometry.wgsl";

@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var paths: texture_2d<f32>;
@group(0) @binding(2) var tints: texture_2d<f32>;

fn hash(p: vec2f) -> f32 {
  return fract(sin(dot(p, vec2f(127.1, 311.7))) * 43758.5453);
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

  let geometry = prismGeometry(params);
  let apex = geometry.apex;
  let left = geometry.left;
  let right = geometry.right;
  let entryPoint = geometry.entryPoint;
  let source = entryPoint - geometry.incoming * 20.0;
  let c = params.center;
  let r = params.radius;

  var light = vec3f(0.0);
  let intro = params.intro;

  // The white beam before the prism.
  let inDistance = segmentDistance(p, source, entryPoint);
  light += vec3f(1.0, 0.98, 0.96) * beam(inDistance, 0.006 + px) * 1.1;

  // The ray geometry is shared, but distances and beam intensities vary per pixel.
  var spectral = vec3f(0.0);
  var balance = vec3f(0.0);
  var inside = 0.0;
  var exitGlow = 0.0;
  for (var i = 0; i < SAMPLES; i++) {
    let coord = vec2i(i, 0);
    let tint = textureLoad(tints, coord, 0);
    balance += tint.rgb;
    if (tint.a == 0.0) {
      continue;
    }

    let path = textureLoad(paths, coord, 0);
    let exitPoint = path.xy;
    let outgoing = path.zw;
    inside += beam(segmentDistance(p, entryPoint, exitPoint), 0.004 + px) / f32(SAMPLES);

    if (dot(outgoing, outgoing) < 0.5) {
      // Total internal reflection: this colour stays in the glass.
      continue;
    }
    let ray = rayDistance(p, exitPoint, outgoing);
    // Beams widen and dim as they travel, so the fan stays soft far out.
    let width = 0.007 + px + ray.y * 0.018;
    let intensity = beam(ray.x, width) / (1.0 + ray.y * 0.35);
    spectral += tint.rgb * intensity;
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
