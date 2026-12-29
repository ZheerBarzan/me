// Shared by the per-wavelength ray pass and the screen pass.
export const SAMPLES: i32 = 24;

export struct Params {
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

export fn cross2(a: vec2f, b: vec2f) -> f32 {
  return a.x * b.y - a.y * b.x;
}

struct Geometry {
  apex: vec2f,
  left: vec2f,
  right: vec2f,
  entryPoint: vec2f,
  incoming: vec2f,
}

export fn prismGeometry(optics: Params) -> Geometry {
  // Prism vertices: an equilateral triangle, apex up, slowly breathing.
  let angle = optics.rotation + sin(optics.time * 0.25) * 0.02;
  let cs = cos(angle);
  let sn = sin(angle);
  let rot = mat2x2f(cs, sn, -sn, cs);
  let c = optics.center;
  let r = optics.radius;
  let apex = c + rot * vec2f(0.0, r);
  let left = c + rot * vec2f(-0.8660254, -0.5) * r;
  let right = c + rot * vec2f(0.8660254, -0.5) * r;

  // Incoming white beam, aimed at a point on the left face.
  let entryPoint = mix(left, apex, optics.entry);
  let incoming = normalize(vec2f(1.0, optics.slope));
  return Geometry(apex, left, right, entryPoint, incoming);
}
