import {
  BoxGeometry,
  BufferGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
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

function createShadowTexture(): CanvasTexture {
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

  // ---------- Lower body: boxy three-box silhouette ----------
  const bodyShape = new Shape();
  bodyShape.moveTo(-2.12, 0.3);
  bodyShape.lineTo(-1.62, 0.3);
  bodyShape.absarc(-1.26, 0.3, 0.36, Math.PI, 0, true);
  bodyShape.lineTo(0.96, 0.3);
  bodyShape.absarc(1.32, 0.3, 0.36, Math.PI, 0, true);
  bodyShape.lineTo(2.08, 0.28);
  bodyShape.lineTo(2.16, 0.44);
  bodyShape.lineTo(2.14, 0.76);
  bodyShape.lineTo(0.95, 0.85);
  bodyShape.lineTo(-1.12, 0.87);
  bodyShape.lineTo(-2.12, 0.83);
  bodyShape.lineTo(-2.16, 0.44);
  bodyShape.closePath();

  const bodyWidth = 1.62;
  const lowerBodyGeo = geo(
    new ExtrudeGeometry(bodyShape, {
      depth: bodyWidth,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.035,
      bevelThickness: 0.035,
    }),
  );
  lowerBodyGeo.translate(0, 0, -bodyWidth / 2);
  body.add(new Mesh(lowerBodyGeo, paintMat));

  // Wheel houses so nothing shows through the arch openings
  const wellGeo = geo(new CylinderGeometry(0.35, 0.35, 0.34, 20));
  wellGeo.rotateX(Math.PI / 2);
  for (const [wx, wz] of [
    [1.32, -0.7],
    [1.32, 0.7],
    [-1.26, -0.7],
    [-1.26, 0.7],
  ]) {
    const well = new Mesh(wellGeo, underbodyMat);
    well.position.set(wx, 0.34, wz);
    body.add(well);
  }

  const floorGeo = geo(new BoxGeometry(4.0, 0.08, 1.54));
  const floorMesh = new Mesh(floorGeo, underbodyMat);
  floorMesh.position.set(0, 0.26, 0);
  body.add(floorMesh);

  // ---------- Hood creases, cowl and wipers ----------
  const creaseGeo = geo(new BoxGeometry(1.1, 0.02, 0.035));
  const seamGeo = geo(new BoxGeometry(1.1, 0.014, 0.014));
  for (const side of [-1, 1]) {
    const crease = new Mesh(creaseGeo, paintMat);
    crease.position.set(1.52, 0.836, side * 0.44);
    crease.rotation.z = -0.085;
    body.add(crease);
  }
  const centerSeam = new Mesh(seamGeo, paintDarkMat);
  centerSeam.position.set(1.52, 0.836, 0);
  centerSeam.rotation.z = -0.085;
  body.add(centerSeam);

  const cowlGeo = geo(new BoxGeometry(0.15, 0.022, 1.42));
  const cowlMesh = new Mesh(cowlGeo, blackTrimMat);
  cowlMesh.position.set(0.92, 0.878, 0);
  body.add(cowlMesh);

  const wiperGeo = geo(new BoxGeometry(0.045, 0.02, 0.52));
  for (const z of [-0.3, 0.24]) {
    const wiper = new Mesh(wiperGeo, blackTrimMat);
    wiper.position.set(0.87, 0.9, z);
    wiper.rotation.y = 0.16;
    body.add(wiper);
  }

  // ---------- Greenhouse ----------
  // Upright 1980s glasshouse: ~32 degree windscreen rake, flat roof.
  const CABIN_BEVEL = 0.018;

  const cabinShape = new Shape();
  cabinShape.moveTo(-1.16, 0.85);
  cabinShape.lineTo(0.9, 0.85);
  cabinShape.lineTo(0.58, 1.36);
  cabinShape.lineTo(-0.9, 1.36);
  cabinShape.closePath();

  const cabinWidth = 1.38;
  const cabinGeo = geo(
    new ExtrudeGeometry(cabinShape, {
      depth: cabinWidth,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: CABIN_BEVEL,
      bevelThickness: 0.05,
    }),
  );
  cabinGeo.translate(0, 0, -cabinWidth / 2);
  body.add(new Mesh(cabinGeo, paintMat));

  // Windscreen: raked ~32 degrees, normal pointing forward and up.
  // The pane is pushed just clear of the bevelled paint so it never z-fights.
  const windshieldGeo = geo(new PlaneGeometry(1.3, 0.64));
  const windshield = new Mesh(windshieldGeo, glassMat);
  windshield.position.set(0.7655, 1.121, 0);
  windshield.rotation.set(0, Math.PI / 2, 0);
  windshield.rotateX(-0.56);
  body.add(windshield);

  // Backlight
  const rearGlassGeo = geo(new PlaneGeometry(1.3, 0.61));
  const rearGlass = new Mesh(rearGlassGeo, glassMat);
  rearGlass.position.set(-1.0567, 1.1187, 0);
  rearGlass.rotation.set(0, -Math.PI / 2, 0);
  rearGlass.rotateX(-0.471);
  body.add(rearGlass);

  // Side glass + chrome window surrounds + black pillars
  const sideGlassShape = new Shape();
  sideGlassShape.moveTo(-1.08, 0.89);
  sideGlassShape.lineTo(0.84, 0.89);
  sideGlassShape.lineTo(0.55, 1.32);
  sideGlassShape.lineTo(-0.86, 1.32);
  sideGlassShape.closePath();
  const sideGlassGeo = geo(new ShapeGeometry(sideGlassShape));

  for (const side of [-1, 1]) {
    const zSide = side * (cabinWidth / 2 + 0.085);

    const sideGlass = new Mesh(sideGlassGeo, glassMat);
    sideGlass.position.set(0, 0, zSide);
    body.add(sideGlass);

    const topRail = new Mesh(geo(new BoxGeometry(1.5, 0.024, 0.02)), chromeMat);
    topRail.position.set(-0.16, 1.335, zSide - side * 0.004);
    body.add(topRail);

    const beltRail = new Mesh(geo(new BoxGeometry(1.98, 0.026, 0.022)), chromeMat);
    beltRail.position.set(-0.12, 0.885, zSide - side * 0.004);
    body.add(beltRail);

    const aPillar = new Mesh(geo(new BoxGeometry(0.64, 0.024, 0.02)), chromeMat);
    aPillar.position.set(0.74, 1.107, zSide - side * 0.004);
    aPillar.rotation.z = -0.56;
    body.add(aPillar);

    const cPillar = new Mesh(geo(new BoxGeometry(0.6, 0.024, 0.02)), chromeMat);
    cPillar.position.set(-1.032, 1.107, zSide - side * 0.004);
    cPillar.rotation.z = 0.47;
    body.add(cPillar);

    const bPillar = new Mesh(geo(new BoxGeometry(0.07, 0.46, 0.02)), blackTrimMat);
    bPillar.position.set(-0.08, 1.107, zSide - side * 0.004);
    bPillar.rotation.z = 0.02;
    body.add(bPillar);

    const quarterDivider = new Mesh(geo(new BoxGeometry(0.034, 0.44, 0.018)), blackTrimMat);
    quarterDivider.position.set(-0.6, 1.107, zSide - side * 0.004);
    quarterDivider.rotation.z = 0.06;
    body.add(quarterDivider);

    // 1980s rectangular door mirror
    const mirrorGroup = new Group();
    mirrorGroup.position.set(0.72, 0.93, side * (bodyWidth / 2 + 0.01));
    const stalk = new Mesh(geo(new BoxGeometry(0.08, 0.042, 0.1)), blackTrimMat);
    stalk.position.set(0, 0, side * 0.03);
    const housing = new Mesh(geo(new BoxGeometry(0.12, 0.088, 0.16)), blackTrimMat);
    housing.position.set(-0.02, 0.022, side * 0.1);
    mirrorGroup.add(stalk, housing);
    body.add(mirrorGroup);
  }

  // ---------- Side trim, handles, seams, mudflaps ----------
  const zBodySide = bodyWidth / 2 + 0.04;
  for (const side of [-1, 1]) {
    const z = side * zBodySide;

    const rubBlack = new Mesh(geo(new BoxGeometry(1.82, 0.05, 0.024)), blackTrimMat);
    rubBlack.position.set(0.03, 0.505, z);
    const rubChrome = new Mesh(geo(new BoxGeometry(1.82, 0.026, 0.028)), chromeMat);
    rubChrome.position.set(0.03, 0.522, z);
    body.add(rubBlack, rubChrome);

    const frontChrome = new Mesh(geo(new BoxGeometry(0.32, 0.026, 0.028)), chromeMat);
    frontChrome.position.set(1.88, 0.508, z);
    const frontBlack = new Mesh(geo(new BoxGeometry(0.32, 0.046, 0.024)), blackTrimMat);
    frontBlack.position.set(1.88, 0.492, z);
    body.add(frontChrome, frontBlack);

    const rearChrome = new Mesh(geo(new BoxGeometry(0.44, 0.026, 0.028)), chromeMat);
    rearChrome.position.set(-1.86, 0.508, z);
    const rearBlack = new Mesh(geo(new BoxGeometry(0.44, 0.046, 0.024)), blackTrimMat);
    rearBlack.position.set(-1.86, 0.492, z);
    const sideMarker = new Mesh(geo(new BoxGeometry(0.11, 0.034, 0.026)), tailRedMat);
    sideMarker.position.set(-1.88, 0.572, z);
    body.add(rearChrome, rearBlack, sideMarker);

    const rocker = new Mesh(geo(new BoxGeometry(1.78, 0.024, 0.024)), chromeMat);
    rocker.position.set(0.03, 0.3, z);
    body.add(rocker);

    for (const seamX of [0.76, -0.08, -0.84]) {
      const seam = new Mesh(geo(new BoxGeometry(0.014, 0.58, 0.018)), paintDarkMat);
      seam.position.set(seamX, 0.56, z);
      body.add(seam);
    }

    for (const handleX of [0.12, -0.66]) {
      const recess = new Mesh(geo(new BoxGeometry(0.14, 0.05, 0.02)), blackTrimMat);
      recess.position.set(handleX, 0.74, z);
      const bar = new Mesh(geo(new BoxGeometry(0.15, 0.03, 0.03)), chromeMat);
      bar.position.set(handleX, 0.748, z + side * 0.005);
      body.add(recess, bar);
    }

    const keyhole = new Mesh(geo(new BoxGeometry(0.024, 0.024, 0.026)), chromeMat);
    keyhole.position.set(0.12, 0.68, z + side * 0.004);
    body.add(keyhole);

    const frontFlap = new Mesh(geo(new BoxGeometry(0.032, 0.2, 0.2)), blackTrimMat);
    frontFlap.position.set(0.93, 0.21, side * 0.78);
    const rearFlap = new Mesh(geo(new BoxGeometry(0.032, 0.21, 0.2)), blackTrimMat);
    rearFlap.position.set(-1.64, 0.22, side * 0.78);
    body.add(frontFlap, rearFlap);
  }

  // ---------- Front fascia ----------
  const grilleMesh = new Mesh(geo(new BoxGeometry(0.05, 0.16, 0.78)), grilleMat);
  grilleMesh.position.set(2.168, 0.64, 0);
  body.add(grilleMesh);

  const grilleTop = new Mesh(geo(new BoxGeometry(0.06, 0.02, 0.8)), chromeMat);
  grilleTop.position.set(2.172, 0.724, 0);
  const grilleBottom = new Mesh(geo(new BoxGeometry(0.06, 0.018, 0.8)), chromeMat);
  grilleBottom.position.set(2.172, 0.556, 0);
  body.add(grilleTop, grilleBottom);

  for (const side of [-1, 1]) {
    const bezel = new Mesh(geo(new BoxGeometry(0.054, 0.17, 0.35)), chromeMat);
    bezel.position.set(2.16, 0.64, side * 0.56);
    const lamp = new Mesh(geo(new BoxGeometry(0.062, 0.15, 0.27)), headlightMat);
    lamp.position.set(2.168, 0.64, side * 0.53);
    const clearCorner = new Mesh(geo(new BoxGeometry(0.062, 0.15, 0.062)), clearLensMat);
    clearCorner.position.set(2.164, 0.64, side * 0.695);
    const amberCorner = new Mesh(geo(new BoxGeometry(0.13, 0.15, 0.07)), amberMat);
    amberCorner.position.set(2.112, 0.64, side * 0.805);
    body.add(bezel, lamp, clearCorner, amberCorner);
  }

  const frontBumper = new Group();
  const fbMain = new Mesh(geo(new BoxGeometry(0.2, 0.18, 1.74)), blackTrimMat);
  fbMain.position.set(2.22, 0.41, 0);
  const fbChrome = new Mesh(geo(new BoxGeometry(0.18, 0.02, 1.75)), chromeMat);
  fbChrome.position.set(2.222, 0.505, 0);
  const fbValence = new Mesh(geo(new BoxGeometry(0.16, 0.1, 1.64)), blackTrimMat);
  fbValence.position.set(2.15, 0.28, 0);
  frontBumper.add(fbMain, fbChrome, fbValence);

  for (const side of [-1, 1]) {
    const fbSide = new Mesh(geo(new BoxGeometry(0.38, 0.18, 0.075)), blackTrimMat);
    fbSide.position.set(2.04, 0.41, side * 0.845);
    const fbSideChrome = new Mesh(geo(new BoxGeometry(0.38, 0.02, 0.079)), chromeMat);
    fbSideChrome.position.set(2.04, 0.5, side * 0.845);
    const bumperSignal = new Mesh(geo(new BoxGeometry(0.032, 0.05, 0.16)), amberMat);
    bumperSignal.position.set(2.228, 0.31, side * 0.54);
    frontBumper.add(fbSide, fbSideChrome, bumperSignal);
  }
  body.add(frontBumper);

  // ---------- Rear fascia ----------
  const rearGarnish = new Mesh(geo(new BoxGeometry(0.05, 0.17, 1.62)), blackTrimMat);
  rearGarnish.position.set(-2.15, 0.65, 0);
  body.add(rearGarnish);

  for (const side of [-1, 1]) {
    const tailRed = new Mesh(geo(new BoxGeometry(0.068, 0.1, 0.46)), tailRedMat);
    tailRed.position.set(-2.16, 0.622, side * 0.56);
    const tailAmber = new Mesh(geo(new BoxGeometry(0.115, 0.056, 0.48)), amberMat);
    tailAmber.position.set(-2.132, 0.702, side * 0.57);
    const tailReverse = new Mesh(geo(new BoxGeometry(0.068, 0.076, 0.14)), clearLensMat);
    tailReverse.position.set(-2.16, 0.628, side * 0.25);
    body.add(tailRed, tailAmber, tailReverse);
  }

  const rbMain = new Mesh(geo(new BoxGeometry(0.19, 0.18, 1.72)), blackTrimMat);
  rbMain.position.set(-2.2, 0.41, 0);
  const rbChrome = new Mesh(geo(new BoxGeometry(0.18, 0.02, 1.73)), chromeMat);
  rbChrome.position.set(-2.202, 0.505, 0);
  body.add(rbMain, rbChrome);

  for (const side of [-1, 1]) {
    const rbSide = new Mesh(geo(new BoxGeometry(0.42, 0.18, 0.075)), blackTrimMat);
    rbSide.position.set(-1.98, 0.41, side * 0.845);
    const rbSideChrome = new Mesh(geo(new BoxGeometry(0.42, 0.02, 0.079)), chromeMat);
    rbSideChrome.position.set(-1.98, 0.5, side * 0.845);
    body.add(rbSide, rbSideChrome);
  }

  const tailpipeGeo = geo(new CylinderGeometry(0.034, 0.034, 0.26, 12));
  tailpipeGeo.rotateZ(Math.PI / 2);
  const tailpipe = new Mesh(tailpipeGeo, chromeMat);
  tailpipe.position.set(-2.18, 0.26, -0.52);
  body.add(tailpipe);

  // ---------- Wheels ----------
  const wheelRadius = 0.33;
  const tireWidth = 0.21;

  const tireMainGeo = geo(new CylinderGeometry(wheelRadius, wheelRadius, tireWidth, 28));
  tireMainGeo.rotateX(Math.PI / 2);
  const tireShoulderGeo = geo(new TorusGeometry(wheelRadius - 0.032, 0.035, 10, 28));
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
  frontLeftSteer.position.set(1.32, wheelRadius, -0.78);
  const flRoller = buildWheel(-1);
  frontLeftSteer.add(flRoller);
  root.add(frontLeftSteer);

  const frontRightSteer = new Group();
  frontRightSteer.position.set(1.32, wheelRadius, 0.78);
  const frRoller = buildWheel(1);
  frontRightSteer.add(frRoller);
  root.add(frontRightSteer);

  const rearLeft = new Group();
  rearLeft.position.set(-1.26, wheelRadius, -0.78);
  const rlRoller = buildWheel(-1);
  rearLeft.add(rlRoller);
  root.add(rearLeft);

  const rearRight = new Group();
  rearRight.position.set(-1.26, wheelRadius, 0.78);
  const rrRoller = buildWheel(1);
  rearRight.add(rrRoller);
  root.add(rearRight);

  // ---------- Ground shadow + smoke anchors ----------
  const shadowTex = tex(createShadowTexture());
  const shadowMat = mat(
    new MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    }),
  );
  const shadowGeo = geo(new PlaneGeometry(5.2, 2.4));
  shadowGeo.rotateX(-Math.PI / 2);
  const groundShadow = new Mesh(shadowGeo, shadowMat);
  groundShadow.position.set(0, 0.014, 0);
  groundShadow.renderOrder = -1;
  root.add(groundShadow);

  const rearLeftSmokeAnchor = new Object3D();
  rearLeftSmokeAnchor.position.set(-1.44, 0.14, -0.8);
  root.add(rearLeftSmokeAnchor);

  const rearRightSmokeAnchor = new Object3D();
  rearRightSmokeAnchor.position.set(-1.44, 0.14, 0.8);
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
    wheelRadius,
    bounds: { length: 4.62, width: 1.9, height: 1.44 },
    dispose,
  };
}
