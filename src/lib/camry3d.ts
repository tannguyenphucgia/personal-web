import {
  BoxGeometry,
  BufferGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  CircleGeometry,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  Material,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Object3D,
  PlaneGeometry,
  Shape,
  ShapeGeometry,
  SRGBColorSpace,
  Texture,
  TorusGeometry,
} from 'three';

export interface CamryRig {
  /** Root group positioned and oriented along the 3D spline */
  root: Group;
  /** Suspended body group for pitch (braking/acceleration), roll (cornering) and vertical bounce */
  chassis: Group;
  /** Front steering pivots (rotate on Y to steer / countersteer) */
  frontLeftSteer: Group;
  frontRightSteer: Group;
  /** All four wheel rolling groups [FL, FR, RL, RR] (rotate on Z as distance is travelled) */
  wheelRollers: [Group, Group, Group, Group];
  /** Soft ground contact shadow that stays hugged to the floor */
  groundShadow: Mesh;
  /** Rear tire smoke emitter anchors */
  rearLeftSmokeAnchor: Object3D;
  rearRightSmokeAnchor: Object3D;
  /** Wheel radius in world units, for distance -> rotation math */
  wheelRadius: number;
  /** Body half-extents, used by the camera framing solver */
  bounds: { length: number; width: number; height: number };
  /** Release every geometry, material and procedural texture */
  dispose: () => void;
}

/* ------------------------------------------------------------------ *
 *  Proportions of a first generation (XV10) Toyota Camry sedan
 * ------------------------------------------------------------------ */

/** Overall length, bumper to bumper. */
const LENGTH = 4.45;
/** Body width, without mirrors. */
const BODY_WIDTH = 1.69;
const HALF_WIDTH = BODY_WIDTH / 2;
/** Roof height above the ground. */
const ROOF_Y = 1.375;
/** Beltline: where the glasshouse meets the body sides. */
const BELT_Y = 0.99;
/** Bottom edge of the body sides (the rocker). */
const ROCKER_Y = 0.3;
/** Axle positions. The V10 has a short front overhang and a long rear one. */
const FRONT_AXLE = 1.435;
const REAR_AXLE = -1.085;
/** Wheel and arch sizing. */
const WHEEL_R = 0.33;
const WHEEL_Z = 0.74;
const ARCH_R = 0.4;
/** Greenhouse and deck landmarks. */
const COWL_X = 0.84;
const ROOF_FRONT_X = 0.5;
const ROOF_REAR_X = -0.7;
const TRUNK_BASE_X = -1.03;
const TRUNK_REAR_X = -2.19;
const FRONT_X = LENGTH / 2;
const REAR_X = -LENGTH / 2;
/** Bumper boxes are 0.19 deep and sit flush with the body extremities. */
const BUMPER_DEPTH = 0.19;
const BUMPER_FRONT_X = FRONT_X - BUMPER_DEPTH / 2;
const BUMPER_REAR_X = REAR_X + BUMPER_DEPTH / 2;

const PAINT_COLOR = '#1a4c85';
const PAINT_DARK_COLOR = '#10365f';
const TRIM_BLACK = '#1d2129';
const CHROME = '#e2eaf6';
const ALLOY = '#9b9082';
const TIRE = '#191c22';

function createGrilleTexture(): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0d1017';
    ctx.fillRect(0, 0, 256, 64);

    ctx.strokeStyle = '#252c3a';
    ctx.lineWidth = 3;
    for (let y = 10; y <= 54; y += 11) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y);
      ctx.stroke();
    }

    ctx.fillStyle = '#10141d';
    ctx.fillRect(74, 14, 108, 36);
    ctx.strokeStyle = '#8b99b0';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(74, 14, 108, 36);

    // Crisp 1980s "TOYOTA" block lettering with manual letter spacing
    ctx.fillStyle = '#e8effa';
    ctx.font = 'bold 21px Inter, Arial, Helvetica, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const word = 'TOYOTA';
    const spacing = 4;
    const widths = Array.from(word).map((ch) => ctx.measureText(ch).width);
    const total = widths.reduce((a, b) => a + b, 0) + spacing * (word.length - 1);
    let x = 128 - total / 2;
    for (let i = 0; i < word.length; i++) {
      ctx.fillText(word[i], x + widths[i] / 2, 33);
      x += widths[i] + spacing;
    }
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function createHeadlightTexture(): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 32, 4, 64, 32, 62);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.45, '#fff2c6');
    grad.addColorStop(0.85, '#e8be72');
    grad.addColorStop(1, '#9c7b44');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 64);

    ctx.strokeStyle = 'rgba(120, 85, 30, 0.24)';
    ctx.lineWidth = 2;
    for (let x = 8; x < 128; x += 8) {
      ctx.beginPath();
      ctx.moveTo(x, 4);
      ctx.lineTo(x, 60);
      ctx.stroke();
    }

    ctx.strokeStyle = '#d0dae8';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, 124, 60);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function createShadowTexture(): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 256, 128);
    ctx.save();
    ctx.scale(2, 1);
    const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
    grad.addColorStop(0, 'rgba(2, 5, 15, 0.88)');
    grad.addColorStop(0.55, 'rgba(3, 8, 22, 0.58)');
    grad.addColorStop(0.82, 'rgba(5, 11, 28, 0.18)');
    grad.addColorStop(1, 'rgba(5, 11, 28, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(64, 64, 60, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  const texture = new CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Builds a lightweight, recognisable 1986 Toyota Camry (V10 four-door sedan).
 *
 * Local axes:
 *   +X = forward (grille / headlights)
 *   -X = rear (trunk / taillights)
 *   +Y = up (roof)
 *   +Z = right-hand side of the car
 */
export function createCamry1986Model(): CamryRig {
  const geometries: BufferGeometry[] = [];
  const materials: Material[] = [];
  const textures: Texture[] = [];

  const geo = <T extends BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const mat = <T extends Material>(m: T): T => {
    materials.push(m);
    return m;
  };
  const tex = <T extends Texture>(t: T): T => {
    textures.push(t);
    return t;
  };

  const root = new Group();
  root.name = 'Camry1986Root';

  const chassis = new Group();
  chassis.name = 'Camry1986Chassis';
  chassis.position.set(0, 0.34, 0);
  root.add(chassis);

  const body = new Group();
  body.position.set(0, -0.34, 0);
  chassis.add(body);

  // ---------- Materials ----------
  const paintMat = mat(
    new MeshPhysicalMaterial({
      color: new Color(PAINT_COLOR),
      metalness: 0.52,
      roughness: 0.3,
      clearcoat: 1,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.7,
    }),
  );

  const paintDarkMat = mat(
    new MeshStandardMaterial({
      color: new Color(PAINT_DARK_COLOR),
      metalness: 0.45,
      roughness: 0.42,
      envMapIntensity: 1.2,
    }),
  );

  const glassMat = mat(
    new MeshPhysicalMaterial({
      color: new Color('#070d18'),
      metalness: 0.04,
      roughness: 0.13,
      clearcoat: 0.9,
      clearcoatRoughness: 0.08,
      envMapIntensity: 0.5,
      side: DoubleSide,
    }),
  );

  const blackTrimMat = mat(
    new MeshStandardMaterial({
      color: new Color(TRIM_BLACK),
      metalness: 0.16,
      roughness: 0.66,
      envMapIntensity: 1.1,
    }),
  );

  const underbodyMat = mat(
    new MeshStandardMaterial({
      color: new Color('#05080f'),
      metalness: 0,
      roughness: 1,
    }),
  );

  // Inner wheel arch liner: dark, matte, seen from every angle.
  const linerMat = mat(
    new MeshStandardMaterial({
      color: new Color('#0a0e16'),
      metalness: 0,
      roughness: 1,
      side: DoubleSide,
    }),
  );

  const chromeMat = mat(
    new MeshStandardMaterial({
      color: new Color(CHROME),
      metalness: 0.9,
      roughness: 0.16,
      envMapIntensity: 1.3,
    }),
  );

  const alloyMat = mat(
    new MeshStandardMaterial({
      color: new Color(ALLOY),
      metalness: 0.75,
      roughness: 0.28,
      envMapIntensity: 1.2,
    }),
  );

  const tireMat = mat(
    new MeshStandardMaterial({
      color: new Color(TIRE),
      metalness: 0.05,
      roughness: 0.85,
    }),
  );

  const headlightTex = tex(createHeadlightTexture());
  const headlightMat = mat(
    new MeshStandardMaterial({
      map: headlightTex,
      emissive: new Color('#ffd07a'),
      emissiveMap: headlightTex,
      emissiveIntensity: 1.15,
      roughness: 0.12,
      metalness: 0.05,
    }),
  );

  const amberMat = mat(
    new MeshStandardMaterial({
      color: new Color('#ff8814'),
      emissive: new Color('#ff6400'),
      emissiveIntensity: 0.55,
      roughness: 0.22,
    }),
  );

  const clearLensMat = mat(
    new MeshStandardMaterial({
      color: new Color('#e6eef8'),
      emissive: new Color('#ffeec6'),
      emissiveIntensity: 0.4,
      roughness: 0.16,
    }),
  );

  const tailRedMat = mat(
    new MeshStandardMaterial({
      color: new Color('#c81e1e'),
      emissive: new Color('#9e1111'),
      emissiveIntensity: 0.5,
      roughness: 0.25,
    }),
  );

  const grilleTex = tex(createGrilleTexture());
  const grilleMat = mat(
    new MeshStandardMaterial({
      map: grilleTex,
      roughness: 0.45,
      metalness: 0.25,
      envMapIntensity: 0.8,
    }),
  );

  // ---------- 1. Lower body ----------
  // Side profile in (X, Y), extruded across the width. The outline carries the
  // hood, the beltline, the trunk lid, both wheel arches and the rocker.
  const bodyShape = new Shape();
  bodyShape.moveTo(-2.16, ROCKER_Y); // rear lower corner
  bodyShape.lineTo(REAR_X, 0.4); // rear bumper face
  bodyShape.lineTo(REAR_X, 0.58);
  bodyShape.lineTo(REAR_X + 0.02, 0.63);
  bodyShape.lineTo(TRUNK_REAR_X, 0.945); // rear deck edge
  bodyShape.lineTo(-1.6, 0.972); // trunk lid, very slightly domed
  bodyShape.lineTo(TRUNK_BASE_X, BELT_Y); // base of the backlight
  bodyShape.lineTo(COWL_X, BELT_Y); // beltline, straight and level
  bodyShape.lineTo(1.6, 0.978); // long flat hood, tiny slope down
  bodyShape.lineTo(2.02, 0.96);
  bodyShape.lineTo(2.11, 0.94); // hood falls away toward the headlamps
  bodyShape.lineTo(2.165, 0.912); // leading edge
  bodyShape.lineTo(2.19, 0.86);
  bodyShape.lineTo(2.19, 0.72); // vertical rectangular fascia
  bodyShape.lineTo(2.20, 0.62);
  bodyShape.lineTo(2.215, 0.44); // front bumper face
  bodyShape.lineTo(2.16, 0.36);
  bodyShape.lineTo(2.1, ROCKER_Y); // front lower corner
  bodyShape.lineTo(FRONT_AXLE + ARCH_R, ROCKER_Y);
  bodyShape.absarc(FRONT_AXLE, ROCKER_Y, ARCH_R, Math.PI, 0, true); // front arch
  bodyShape.lineTo(REAR_AXLE + ARCH_R, ROCKER_Y); // rocker
  bodyShape.absarc(REAR_AXLE, ROCKER_Y, ARCH_R, 0, Math.PI, false); // rear arch
  bodyShape.lineTo(-2.16, ROCKER_Y);
  bodyShape.closePath();

  const lowerBodyGeo = geo(
    new ExtrudeGeometry(bodyShape, {
      depth: BODY_WIDTH,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.035,
      bevelThickness: 0.035,
    }),
  );
  lowerBodyGeo.translate(0, 0, -BODY_WIDTH / 2);
  body.add(new Mesh(lowerBodyGeo, paintMat));

  // Wheel houses: an open liner tube that fills the arch opening without
  // hiding the wheel, closed off by a disc on the inboard side.
  const wellTubeGeo = geo(new CylinderGeometry(0.42, 0.42, 0.3, 20, 1, true));
  wellTubeGeo.rotateX(Math.PI / 2);
  const wellDiscGeo = geo(new CircleGeometry(0.42, 20));
  for (const [wx, wz] of [
    [FRONT_AXLE, -1],
    [FRONT_AXLE, 1],
    [REAR_AXLE, -1],
    [REAR_AXLE, 1],
  ]) {
    const liner = new Mesh(wellTubeGeo, linerMat);
    liner.position.set(wx, 0.32, wz * 0.71);
    body.add(liner);

    const back = new Mesh(wellDiscGeo, linerMat);
    back.position.set(wx, 0.32, wz * 0.56);
    back.rotation.y = wz > 0 ? 0 : Math.PI;
    body.add(back);
  }

  const floorGeo = geo(new BoxGeometry(3.9, 0.08, 1.6));
  const floorMesh = new Mesh(floorGeo, underbodyMat);
  floorMesh.position.set(0, 0.27, 0);
  body.add(floorMesh);

  // ---------- 2. Hood creases, cowl and wipers ----------
  const creaseGeo = geo(new BoxGeometry(1.0, 0.018, 0.035));
  const seamGeo = geo(new BoxGeometry(1.0, 0.012, 0.012));
  for (const side of [-1, 1]) {
    const crease = new Mesh(creaseGeo, paintMat);
    crease.position.set(1.5, 0.966, side * 0.45);
    crease.rotation.z = -0.037;
    body.add(crease);
  }
  const centerSeam = new Mesh(seamGeo, paintDarkMat);
  centerSeam.position.set(1.5, 0.966, 0);
  centerSeam.rotation.z = -0.037;
  body.add(centerSeam);

  const cowlGeo = geo(new BoxGeometry(0.14, 0.022, 1.4));
  const cowlMesh = new Mesh(cowlGeo, blackTrimMat);
  cowlMesh.position.set(0.87, 0.995, 0);
  body.add(cowlMesh);

  const wiperGeo = geo(new BoxGeometry(0.045, 0.02, 0.52));
  for (const z of [-0.28, 0.24]) {
    const wiper = new Mesh(wiperGeo, blackTrimMat);
    wiper.position.set(0.83, 1.012, z);
    wiper.rotation.y = 0.16;
    body.add(wiper);
  }

  // ---------- 3. Greenhouse ----------
  const CABIN_BEVEL = 0.018;
  const CABIN_WIDTH = 1.5;

  const cabinShape = new Shape();
  cabinShape.moveTo(TRUNK_BASE_X, BELT_Y); // base of the backlight
  cabinShape.lineTo(COWL_X, BELT_Y); // cowl
  cabinShape.lineTo(ROOF_FRONT_X, ROOF_Y); // top of the windscreen
  cabinShape.lineTo(ROOF_REAR_X, ROOF_Y); // roof, flat
  cabinShape.closePath();

  const cabinGeo = geo(
    new ExtrudeGeometry(cabinShape, {
      depth: CABIN_WIDTH,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: CABIN_BEVEL,
      bevelThickness: 0.05,
    }),
  );
  cabinGeo.translate(0, 0, -CABIN_WIDTH / 2);
  body.add(new Mesh(cabinGeo, paintMat));

  // Windscreen: 41 degrees of rake, normal pointing forward and up.
  const windshieldGeo = geo(new PlaneGeometry(1.4, 0.54));
  const windshield = new Mesh(windshieldGeo, glassMat);
  windshield.position.set(0.689, 1.2, 0);
  windshield.rotation.set(0, Math.PI / 2, 0);
  windshield.rotateX(-0.723);
  body.add(windshield);

  // Backlight: 40 degrees of rake, relatively upright.
  const rearGlassGeo = geo(new PlaneGeometry(1.4, 0.53));
  const rearGlass = new Mesh(rearGlassGeo, glassMat);
  rearGlass.position.set(-0.885, 1.1995, 0);
  rearGlass.rotation.set(0, -Math.PI / 2, 0);
  rearGlass.rotateX(-0.709);
  body.add(rearGlass);

  // Side glass: a long front door window and a slightly shorter rear door
  // window, so the two doors read separately.
  const frontGlassShape = new Shape();
  frontGlassShape.moveTo(0.78, 1.005);
  frontGlassShape.lineTo(0.455, 1.345);
  frontGlassShape.lineTo(0.06, 1.345);
  frontGlassShape.lineTo(0.06, 1.005);
  frontGlassShape.closePath();
  const frontGlassGeo = geo(new ShapeGeometry(frontGlassShape));

  const rearGlassShape = new Shape();
  rearGlassShape.moveTo(-0.02, 1.005);
  rearGlassShape.lineTo(-0.02, 1.345);
  rearGlassShape.lineTo(-0.655, 1.345);
  rearGlassShape.lineTo(-0.955, 1.005);
  rearGlassShape.closePath();
  const rearGlassSideGeo = geo(new ShapeGeometry(rearGlassShape));

  const zCabin = CABIN_WIDTH / 2 + 0.055;

  for (const side of [-1, 1]) {
    const zSide = side * zCabin;

    const frontGlass = new Mesh(frontGlassGeo, glassMat);
    frontGlass.position.set(0, 0, zSide);
    body.add(frontGlass);

    const rearGlassSide = new Mesh(rearGlassSideGeo, glassMat);
    rearGlassSide.position.set(0, 0, zSide);
    body.add(rearGlassSide);

    // Chrome drip rail along the roof edge
    const topRail = new Mesh(geo(new BoxGeometry(1.22, 0.024, 0.02)), chromeMat);
    topRail.position.set(-0.1, 1.35, zSide - side * 0.004);
    body.add(topRail);

    // Chrome beltline moulding at the base of the glass
    const beltRail = new Mesh(geo(new BoxGeometry(1.9, 0.026, 0.022)), chromeMat);
    beltRail.position.set(-0.08, 0.968, side * (HALF_WIDTH + 0.006));
    body.add(beltRail);

    // A-pillar and C-pillar chrome surrounds
    const aPillar = new Mesh(geo(new BoxGeometry(0.52, 0.024, 0.02)), chromeMat);
    aPillar.position.set(0.6175, 1.175, zSide - side * 0.004);
    aPillar.rotation.z = -0.723;
    body.add(aPillar);

    const cPillar = new Mesh(geo(new BoxGeometry(0.53, 0.024, 0.02)), chromeMat);
    cPillar.position.set(-0.8275, 1.19, zSide - side * 0.004);
    cPillar.rotation.z = 0.709;
    body.add(cPillar);

    // Matte black B-pillar between the two door windows
    const bPillar = new Mesh(geo(new BoxGeometry(0.085, 0.36, 0.02)), blackTrimMat);
    bPillar.position.set(0.02, 1.175, zSide - side * 0.004);
    body.add(bPillar);

    // Thin divider in front of the small fixed quarter light
    const quarterDivider = new Mesh(geo(new BoxGeometry(0.03, 0.36, 0.018)), blackTrimMat);
    quarterDivider.position.set(-0.775, 1.175, zSide - side * 0.004);
    body.add(quarterDivider);

    // 1980s rectangular door mirror at the front of the front door
    const mirrorGroup = new Group();
    mirrorGroup.position.set(0.76, 1.0, side * (HALF_WIDTH + 0.01));
    const stalk = new Mesh(geo(new BoxGeometry(0.08, 0.042, 0.1)), blackTrimMat);
    stalk.position.set(0, 0, side * 0.03);
    const housing = new Mesh(geo(new BoxGeometry(0.12, 0.088, 0.16)), blackTrimMat);
    housing.position.set(-0.02, 0.022, side * 0.1);
    mirrorGroup.add(stalk, housing);
    body.add(mirrorGroup);
  }

  // ---------- 4. Side trim, door shut lines, handles, mudflaps ----------
  const zBodySide = HALF_WIDTH + 0.04;
  for (const side of [-1, 1]) {
    const z = side * zBodySide;

    // Black rub strip with a bright chrome strip above it, along the doors
    const rubBlack = new Mesh(geo(new BoxGeometry(1.78, 0.05, 0.024)), blackTrimMat);
    rubBlack.position.set(0.06, 0.6, z);
    const rubChrome = new Mesh(geo(new BoxGeometry(1.78, 0.026, 0.028)), chromeMat);
    rubChrome.position.set(0.06, 0.617, z);
    body.add(rubBlack, rubChrome);

    // Front fender rub-strip segment
    const frontChrome = new Mesh(geo(new BoxGeometry(0.3, 0.026, 0.028)), chromeMat);
    frontChrome.position.set(1.85, 0.6, z);
    const frontBlack = new Mesh(geo(new BoxGeometry(0.3, 0.046, 0.024)), blackTrimMat);
    frontBlack.position.set(1.85, 0.584, z);
    body.add(frontChrome, frontBlack);

    // Rear quarter rub-strip segment and side marker
    const rearChrome = new Mesh(geo(new BoxGeometry(0.46, 0.026, 0.028)), chromeMat);
    rearChrome.position.set(-1.86, 0.6, z);
    const rearBlack = new Mesh(geo(new BoxGeometry(0.46, 0.046, 0.024)), blackTrimMat);
    rearBlack.position.set(-1.86, 0.584, z);
    const sideMarker = new Mesh(geo(new BoxGeometry(0.11, 0.034, 0.026)), tailRedMat);
    sideMarker.position.set(-1.88, 0.664, z);
    body.add(rearChrome, rearBlack, sideMarker);

    // Chrome rocker moulding between the arches
    const rocker = new Mesh(geo(new BoxGeometry(1.7, 0.024, 0.024)), chromeMat);
    rocker.position.set(0.175, 0.305, z);
    body.add(rocker);

    // Vertical door shut lines
    for (const seamX of [0.92, -0.02, -0.74]) {
      const seam = new Mesh(geo(new BoxGeometry(0.014, 0.62, 0.018)), paintDarkMat);
      seam.position.set(seamX, 0.63, z);
      body.add(seam);
    }

    // Chrome rectangular door handles, just behind the B-pillar of each door
    for (const handleX of [0.28, -0.5]) {
      const recess = new Mesh(geo(new BoxGeometry(0.14, 0.05, 0.02)), blackTrimMat);
      recess.position.set(handleX, 0.87, z);
      const bar = new Mesh(geo(new BoxGeometry(0.15, 0.03, 0.03)), chromeMat);
      bar.position.set(handleX, 0.878, z + side * 0.005);
      body.add(recess, bar);
    }

    // Keyhole cylinder below the front door handle
    const keyhole = new Mesh(geo(new BoxGeometry(0.024, 0.024, 0.026)), chromeMat);
    keyhole.position.set(0.28, 0.81, z + side * 0.004);
    body.add(keyhole);

    // Black mudflaps behind each wheel
    const frontFlap = new Mesh(geo(new BoxGeometry(0.032, 0.2, 0.2)), blackTrimMat);
    frontFlap.position.set(1.01, 0.21, side * 0.76);
    const rearFlap = new Mesh(geo(new BoxGeometry(0.032, 0.21, 0.2)), blackTrimMat);
    rearFlap.position.set(-1.47, 0.22, side * 0.76);
    body.add(frontFlap, rearFlap);
  }

  // ---------- 5. Front fascia: slatted TOYOTA grille, rectangular headlamps ----------
  // The lamps sit just proud of the vertical fascia panel.
  const grilleMesh = new Mesh(geo(new BoxGeometry(0.05, 0.18, 0.8)), grilleMat);
  grilleMesh.position.set(2.2, 0.775, 0);
  body.add(grilleMesh);

  const grilleTop = new Mesh(geo(new BoxGeometry(0.06, 0.02, 0.82)), chromeMat);
  grilleTop.position.set(2.2, 0.87, 0);
  const grilleBottom = new Mesh(geo(new BoxGeometry(0.06, 0.018, 0.82)), chromeMat);
  grilleBottom.position.set(2.2, 0.678, 0);
  body.add(grilleTop, grilleBottom);

  for (const side of [-1, 1]) {
    const bezel = new Mesh(geo(new BoxGeometry(0.052, 0.26, 0.33)), chromeMat);
    bezel.position.set(2.196, 0.775, side * 0.55);
    body.add(bezel);

    const lamp = new Mesh(geo(new BoxGeometry(0.06, 0.235, 0.29)), headlightMat);
    lamp.position.set(2.202, 0.775, side * 0.53);
    body.add(lamp);

    const clearCorner = new Mesh(geo(new BoxGeometry(0.06, 0.235, 0.06)), clearLensMat);
    clearCorner.position.set(2.198, 0.775, side * 0.7);
    body.add(clearCorner);

    const amberCorner = new Mesh(geo(new BoxGeometry(0.13, 0.235, 0.07)), amberMat);
    amberCorner.position.set(2.145, 0.775, side * 0.795);
    body.add(amberCorner);
  }

  // Matte black front bumper with a chrome top moulding and a lower valance.
  // The bumper reaches down to the bevelled rocker line so no body corner
  // pokes out below it.
  const frontBumper = new Group();
  const fbMain = new Mesh(geo(new BoxGeometry(0.19, 0.34, 1.74)), blackTrimMat);
  fbMain.position.set(BUMPER_FRONT_X, 0.435, 0);
  const fbChrome = new Mesh(geo(new BoxGeometry(0.18, 0.02, 1.75)), chromeMat);
  fbChrome.position.set(BUMPER_FRONT_X + 0.002, 0.602, 0);
  const fbValence = new Mesh(geo(new BoxGeometry(0.16, 0.1, 1.64)), blackTrimMat);
  fbValence.position.set(2.11, 0.27, 0);
  frontBumper.add(fbMain, fbChrome, fbValence);

  for (const side of [-1, 1]) {
    const fbSide = new Mesh(geo(new BoxGeometry(0.36, 0.32, 0.075)), blackTrimMat);
    fbSide.position.set(2.0, 0.425, side * 0.835);
    const fbSideChrome = new Mesh(geo(new BoxGeometry(0.36, 0.02, 0.079)), chromeMat);
    fbSideChrome.position.set(2.0, 0.6, side * 0.835);
    const bumperSignal = new Mesh(geo(new BoxGeometry(0.032, 0.05, 0.16)), amberMat);
    bumperSignal.position.set(2.216, 0.32, side * 0.54);
    frontBumper.add(fbSide, fbSideChrome, bumperSignal);
  }
  body.add(frontBumper);

  // ---------- 6. Rear fascia: wrap-around tail lamps and bumper ----------
  const rearGarnish = new Mesh(geo(new BoxGeometry(0.05, 0.19, 1.62)), blackTrimMat);
  rearGarnish.position.set(-2.205, 0.8, 0);
  body.add(rearGarnish);

  for (const side of [-1, 1]) {
    const tailRed = new Mesh(geo(new BoxGeometry(0.066, 0.11, 0.46)), tailRedMat);
    tailRed.position.set(-2.212, 0.772, side * 0.56);
    const tailAmber = new Mesh(geo(new BoxGeometry(0.11, 0.058, 0.48)), amberMat);
    tailAmber.position.set(-2.185, 0.855, side * 0.57);
    const tailReverse = new Mesh(geo(new BoxGeometry(0.066, 0.08, 0.14)), clearLensMat);
    tailReverse.position.set(-2.212, 0.778, side * 0.25);
    body.add(tailRed, tailAmber, tailReverse);
  }

  const rbMain = new Mesh(geo(new BoxGeometry(0.19, 0.34, 1.72)), blackTrimMat);
  rbMain.position.set(BUMPER_REAR_X, 0.435, 0);
  const rbChrome = new Mesh(geo(new BoxGeometry(0.18, 0.02, 1.73)), chromeMat);
  rbChrome.position.set(BUMPER_REAR_X - 0.002, 0.602, 0);
  body.add(rbMain, rbChrome);

  for (const side of [-1, 1]) {
    const rbSide = new Mesh(geo(new BoxGeometry(0.4, 0.32, 0.075)), blackTrimMat);
    rbSide.position.set(-2.0, 0.425, side * 0.835);
    const rbSideChrome = new Mesh(geo(new BoxGeometry(0.4, 0.02, 0.079)), chromeMat);
    rbSideChrome.position.set(-2.0, 0.6, side * 0.835);
    body.add(rbSide, rbSideChrome);
  }

  const tailpipeGeo = geo(new CylinderGeometry(0.034, 0.034, 0.26, 12));
  tailpipeGeo.rotateZ(Math.PI / 2);
  const tailpipe = new Mesh(tailpipeGeo, chromeMat);
  tailpipe.position.set(-2.19, 0.27, -0.52);
  body.add(tailpipe);

  // ---------- 7. Wheels ----------
  const tireWidth = 0.21;

  const tireMainGeo = geo(new CylinderGeometry(WHEEL_R, WHEEL_R, tireWidth, 28));
  tireMainGeo.rotateX(Math.PI / 2);
  const tireShoulderGeo = geo(new TorusGeometry(WHEEL_R - 0.032, 0.035, 10, 28));
  const rimRadius = 0.215;
  const rimLipGeo = geo(new TorusGeometry(rimRadius, 0.022, 10, 24));
  const rimBarrelGeo = geo(new CylinderGeometry(rimRadius, rimRadius, tireWidth * 0.8, 24));
  rimBarrelGeo.rotateX(Math.PI / 2);
  const brakeDiscGeo = geo(new CylinderGeometry(rimRadius * 0.82, rimRadius * 0.82, tireWidth * 0.5, 20));
  brakeDiscGeo.rotateX(Math.PI / 2);
  const spokeGeo = geo(new BoxGeometry(0.046, rimRadius * 0.9, 0.034));
  const hubCapGeo = geo(new CylinderGeometry(0.058, 0.058, 0.042, 16));
  hubCapGeo.rotateX(Math.PI / 2);
  const centerBadgeGeo = geo(new CylinderGeometry(0.03, 0.03, 0.046, 14));
  centerBadgeGeo.rotateX(Math.PI / 2);

  const buildWheel = (side: -1 | 1): Group => {
    const roller = new Group();
    roller.add(new Mesh(tireMainGeo, tireMat));

    const shoulderOut = new Mesh(tireShoulderGeo, tireMat);
    shoulderOut.position.z = side * (tireWidth * 0.42);
    const shoulderIn = new Mesh(tireShoulderGeo, tireMat);
    shoulderIn.position.z = -side * (tireWidth * 0.42);
    roller.add(shoulderOut, shoulderIn);

    roller.add(new Mesh(rimBarrelGeo, blackTrimMat));
    roller.add(new Mesh(brakeDiscGeo, underbodyMat));

    const faceZ = side * (tireWidth * 0.44);
    const rimLip = new Mesh(rimLipGeo, alloyMat);
    rimLip.position.z = faceZ;
    roller.add(rimLip);

    for (let i = 0; i < 5; i++) {
      const angle = (i * Math.PI * 2) / 5;
      const spoke = new Mesh(spokeGeo, alloyMat);
      const rMid = rimRadius * 0.46;
      spoke.position.set(Math.cos(angle) * rMid, Math.sin(angle) * rMid, faceZ - side * 0.008);
      spoke.rotation.z = angle - Math.PI / 2;
      roller.add(spoke);
    }

    const hubCap = new Mesh(hubCapGeo, alloyMat);
    hubCap.position.z = faceZ - side * 0.006;
    const badge = new Mesh(centerBadgeGeo, paintMat);
    badge.position.z = faceZ - side * 0.004;
    roller.add(hubCap, badge);

    return roller;
  };

  const frontLeftSteer = new Group();
  frontLeftSteer.position.set(FRONT_AXLE, WHEEL_R, -WHEEL_Z);
  const flRoller = buildWheel(-1);
  frontLeftSteer.add(flRoller);
  root.add(frontLeftSteer);

  const frontRightSteer = new Group();
  frontRightSteer.position.set(FRONT_AXLE, WHEEL_R, WHEEL_Z);
  const frRoller = buildWheel(1);
  frontRightSteer.add(frRoller);
  root.add(frontRightSteer);

  const rearLeft = new Group();
  rearLeft.position.set(REAR_AXLE, WHEEL_R, -WHEEL_Z);
  const rlRoller = buildWheel(-1);
  rearLeft.add(rlRoller);
  root.add(rearLeft);

  const rearRight = new Group();
  rearRight.position.set(REAR_AXLE, WHEEL_R, WHEEL_Z);
  const rrRoller = buildWheel(1);
  rearRight.add(rrRoller);
  root.add(rearRight);

  // ---------- 8. Ground shadow and smoke anchors ----------
  const shadowTex = tex(createShadowTexture());
  const shadowMat = mat(
    new MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    }),
  );
  const shadowGeo = geo(new PlaneGeometry(5.0, 2.3));
  shadowGeo.rotateX(-Math.PI / 2);
  const groundShadow = new Mesh(shadowGeo, shadowMat);
  groundShadow.position.set(0, 0.014, 0);
  groundShadow.renderOrder = -1;
  root.add(groundShadow);

  const rearLeftSmokeAnchor = new Object3D();
  rearLeftSmokeAnchor.position.set(REAR_AXLE - 0.18, 0.14, -WHEEL_Z + 0.02);
  root.add(rearLeftSmokeAnchor);

  const rearRightSmokeAnchor = new Object3D();
  rearRightSmokeAnchor.position.set(REAR_AXLE - 0.18, 0.14, WHEEL_Z - 0.02);
  root.add(rearRightSmokeAnchor);

  const dispose = () => {
    for (const g of geometries) g.dispose();
    for (const m of materials) m.dispose();
    for (const t of textures) t.dispose();
  };

  return {
    root,
    chassis,
    frontLeftSteer,
    frontRightSteer,
    wheelRollers: [flRoller, frRoller, rlRoller, rrRoller],
    groundShadow,
    rearLeftSmokeAnchor,
    rearRightSmokeAnchor,
    wheelRadius: WHEEL_R,
    bounds: { length: LENGTH, width: 1.92, height: ROOF_Y },
    dispose,
  };
}
