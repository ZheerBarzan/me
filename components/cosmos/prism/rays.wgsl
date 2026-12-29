// Each texel traces one wavelength through the glass for the entire screen.
import { Params, SAMPLES, cross2, prismGeometry } from "./geometry.wgsl";

@group(0) @binding(0) var<uniform> params: Params;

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

struct Ray {
  @location(0) path: vec4f, // Exit point and outgoing direction.
  @location(1) tint: vec4f, // Spectral response and whether the ray hit a face.
}

@fragment
fn fs_main(@location(0) uv: vec2f) -> Ray {
  let geometry = prismGeometry(params);
  let apex = geometry.apex;
  let left = geometry.left;
  let right = geometry.right;
  let entryPoint = geometry.entryPoint;
  let incoming = geometry.incoming;
  let c = params.center;
  let nLeft = outwardNormal(left, apex, c);
  let i = i32(uv.x * f32(SAMPLES));
  let k = (f32(i) + 0.5) / f32(SAMPLES);
  let wavelength = mix(0.40, 0.70, k);
  let tint = spectrum(wavelength);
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
    return Ray(vec4f(0.0), vec4f(tint, 0.0));
  }

  let outgoing = refract(refracted, -exitNormal, ior);
  return Ray(vec4f(exitPoint, outgoing), vec4f(tint, 1.0));
}
