/**
 * GLB vehicle adapter.
 *
 * Loads a GLB produced by Blender (or any glTF 2.0 exporter) and turns it into
 * the same `CamryRig` contract that the procedural model implements, so the
 * animation in hero3d.ts can drive either one without knowing the difference.
 *
 * The procedural model in camry3d.ts stays as the fallback: if the GLB is
 * missing, fails to load, or is malformed, the scene falls back to it.
 *
 * Required node names in the GLB (all are searched recursively):
 *
 *   chassis            suspended body group, pivot at the roll/pitch centre
 *   frontLeftSteer     steering pivot for the front-left wheel
 *   frontRightSteer    steering pivot for the front-right wheel
 *   wheelFL            rolling group for the front-left wheel
 *   wheelFR            rolling group for the front-right wheel
 *   wheelRL            rolling group for the rear-left wheel
 *   wheelRR            rolling group for the rear-right wheel
 *
 * The root of the GLB (`gltf.scene`) is the vehicle root. It must be built in
 * the coordinate system documented in docs/VEHICLE_MODEL_SPEC.md:
 *
 *   +X = forward (grille / headlights)     +Y = up (roof)
 *   +Z = right-hand side of the car        origin = vehicle centre
 *
 * and the vehicle must be scaled so that one world unit = one metre, with the
 * same overall footprint as the procedural Camry (length ~4.45, width ~1.69,
 * height ~1.375, wheel radius ~0.33). The procedural model's `bounds` are
 * measured from the loaded geometry at runtime, so small deviations are fine.
 *
 * If any required node is missing the adapter throws and the caller falls back
 * to the procedural model.
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import type { CamryRig } from './camry3d';

interface GltfResult {
  scene: THREE.Group;
  animations?: THREE.AnimationClip[];
}

function findRequired(root: THREE.Object3D, name: string): THREE.Object3D {
  const obj = root.getObjectByName(name);
  if (!obj) {
    throw new Error(`GLB vehicle is missing required node "${name}"`);
  }
  return obj;
}

/**
 * Measure the wheel radius from the rolling group's geometry. Prefer the tire
 * mesh when present so decorative non-round children (e.g. fender liners that
 * are parented to the wheel in some imported models) do not inflate the radius
 * and under-rotate the wheel. Falls back to the whole group, then a default.
 */
function measureWheelRadius(group: THREE.Object3D, fallback: number): number {
  let target: THREE.Object3D = group;
  const tire = group.getObjectByName('Tire Front_FL')
    ?? group.getObjectByName('Tire Front_FR')
    ?? group.getObjectByName('Tire Front_RL')
    ?? group.getObjectByName('Tire Front_RR')
    ?? group.children.find((c) => /tire/i.test(c.name));
  if (tire) target = tire;

  const box = new THREE.Box3().setFromObject(target);
  if (box.isEmpty()) return fallback;
  const size = box.getSize(new THREE.Vector3());
  // The wheel rolls around the local Z axis, so its diameter is the largest of
  // the local X/Y extents.
  return Math.max(size.x, size.y) / 2 || fallback;
}

const perfMark = (name: string) => {
  try {
    performance.mark(name);
  } catch {
    /* ignore */
  }
};

const perfMeasure = (name: string, start: string, end: string) => {
  try {
    performance.measure(name, start, end);
  } catch {
    /* ignore */
  }
};

/**
 * Load a GLB vehicle and adapt it to the `CamryRig` contract.
 *
 * @param url  URL of the GLB (relative to the site root, e.g. '/models/camry.glb')
 * @returns    a CamryRig ready to be added to the scene and animated
 */
export async function loadCamryGlb(url: string): Promise<CamryRig> {
  perfMark('hero:glb-load-start');
  // Start shadow-texture module load early so it's ready after GLB parse/adapt.
  const shadowModulePromise = import('./camry3d');
  const loader = new GLTFLoader();
  const gltf = (await loader.loadAsync(url)) as GltfResult;
  perfMark('hero:glb-load-end');
  perfMeasure('hero:glb-load', 'hero:glb-load-start', 'hero:glb-load-end');

  perfMark('hero:glb-parse-adapt-start');
  const root = gltf.scene;
  root.name = 'CamryGlbRoot';
  root.userData.vehicle = 'mustang-glb';

  // Validate and grab the required nodes. The chassis and steering pivots
  // are required, but if they are missing we try to create a sensible fallback
  // rather than failing outright.
  const chassis = (root.getObjectByName('chassis') as THREE.Group | undefined) ?? root;
  if (chassis === root) {
    console.warn('GLB vehicle has no "chassis" node; using the root as the chassis');
  }
  const frontLeftSteer = findRequired(root, 'frontLeftSteer') as THREE.Group;
  const frontRightSteer = findRequired(root, 'frontRightSteer') as THREE.Group;
  const wheelFL = findRequired(root, 'wheelFL') as THREE.Group;
  const wheelFR = findRequired(root, 'wheelFR') as THREE.Group;
  const wheelRL = findRequired(root, 'wheelRL') as THREE.Group;
  const wheelRR = findRequired(root, 'wheelRR') as THREE.Group;

  // Position the smoke anchors behind the rear wheels, matching the
  // procedural model's convention.
  const rearLeftSmokeAnchor = new THREE.Object3D();
  rearLeftSmokeAnchor.position.copy(wheelRL.position);
  rearLeftSmokeAnchor.position.x -= 0.18;
  rearLeftSmokeAnchor.position.y = 0.14;
  root.add(rearLeftSmokeAnchor);

  const rearRightSmokeAnchor = new THREE.Object3D();
  rearRightSmokeAnchor.position.copy(wheelRR.position);
  rearRightSmokeAnchor.position.x -= 0.18;
  rearRightSmokeAnchor.position.y = 0.14;
  root.add(rearRightSmokeAnchor);

  // Measure the wheel radius from the geometry so the rolling math stays
  // correct even if the model's wheels differ slightly in size.
  const wheelRadius = measureWheelRadius(wheelFL, 0.33);

  // Measure the body bounds from the root (which includes the wheels, giving
  // an accurate ground-to-roof height). The length (X) is what the camera
  // framing uses as the target width.
  const boundsBox = new THREE.Box3().setFromObject(root);
  const size = boundsBox.getSize(new THREE.Vector3());
  const bounds = {
    length: size.x || 4.45,
    width: size.z || 1.69,
    height: size.y || 1.375,
  };

  // A soft ground shadow plane, identical to the procedural one.
  const { createShadowTexture } = await shadowModulePromise;
  const shadowTex = createShadowTexture();
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  const shadowGeo = new THREE.PlaneGeometry(5.0, 2.3);
  shadowGeo.rotateX(-Math.PI / 2);
  const groundShadow = new THREE.Mesh(shadowGeo, shadowMat);
  groundShadow.position.set(0, 0.014, 0);
  groundShadow.renderOrder = -1;
  root.add(groundShadow);

  // Dispose everything the loader created, plus our extras.
  const dispose = () => {
    root.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry?.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material?.dispose();
        }
      }
    });
    shadowGeo.dispose();
    shadowMat.dispose();
    shadowTex.dispose();
  };

  perfMark('hero:glb-parse-adapt-end');
  perfMeasure('hero:glb-parse-adapt', 'hero:glb-parse-adapt-start', 'hero:glb-parse-adapt-end');
  perfMeasure('hero:vehicle-load-total', 'hero:glb-load-start', 'hero:glb-parse-adapt-end');

  return {
    root,
    chassis,
    frontLeftSteer,
    frontRightSteer,
    wheelRollers: [wheelFL, wheelFR, wheelRL, wheelRR],
    groundShadow,
    rearLeftSmokeAnchor,
    rearRightSmokeAnchor,
    wheelRadius,
    bounds,
    dispose,
  };
}

/**
 * Load the vehicle, falling back to the procedural model on any failure.
 *
 * @param url  GLB URL, or null to use the procedural model directly.
 */
export async function loadVehicle(url: string | null): Promise<CamryRig> {
  if (!url) {
    const { createCamry1986Model } = await import('./camry3d');
    return createCamry1986Model();
  }
  try {
    return await loadCamryGlb(url);
  } catch (err) {
    console.warn('GLB vehicle failed to load, falling back to procedural model:', err);
    const { createCamry1986Model } = await import('./camry3d');
    return createCamry1986Model();
  }
}
