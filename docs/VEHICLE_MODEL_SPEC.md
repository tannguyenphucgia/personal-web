# Vehicle Model Specification — Blender to Three.js

This document defines the contract between a Blender-authored GLB vehicle model
and the Three.js animation in `src/lib/hero3d.ts`. It is the single source of
truth for the next task (creating or acquiring the GLB).

## Coordinate system

Blender's default Z-up convention must be converted to the Three.js convention
used by the animation:

| Axis | Meaning | Direction |
|---|---|---|
| +X | Forward | grille / headlights point in +X |
| +Y | Up | roof is in +Y |
| +Z | Right | right-hand side of the car faces +Z |
| Origin | Vehicle centre | midpoint of the wheelbase, ground level |

The GLB must be exported with Y-up (glTF's native convention) and the model
must already be authored in the axes above. No runtime rotation is applied by
the loader.

## Scale

One world unit = one metre. The vehicle should match the procedural Camry's
footprint so the camera framing, route and smoke anchors stay correct:

| Property | Value (m) |
|---|---|
| Length (bumper to bumper) | 4.45 |
| Width (body, without mirrors) | 1.69 |
| Height (to roof) | 1.375 |
| Wheelbase | 2.52 |
| Front overhang | 0.79 |
| Rear overhang | 1.14 |
| Wheel radius | 0.33 |
| Wheel Z (centre plane) | ±0.74 |

## Required node names

The GLB scene graph must contain these nodes (searched recursively by name).
They may be empty `Object3D` pivots or groups; the animation manipulates their
transforms.

| Name | Type | Purpose |
|---|---|---|
| `chassis` | Group | Suspended body. Pitch (braking/accel), roll (cornering), vertical bounce applied here. Pivot at roll/pitch centre (Y ≈ 0.34 in vehicle space). |
| `frontLeftSteer` | Group | Steering pivot for the front-left wheel. Rotates on Y. |
| `frontRightSteer` | Group | Steering pivot for the front-right wheel. Rotates on Y. |
| `wheelFL` | Group | Rolling group for the front-left wheel. Rotates on Z. |
| `wheelFR` | Group | Rolling group for the front-right wheel. Rotates on Z. |
| `wheelRL` | Group | Rolling group for the rear-left wheel. Rotates on Z. |
| `wheelRR` | Group | Rolling group for the rear-right wheel. Rotates on Z. |

The vehicle body (paint, glass, trim, etc.) should be a child of `chassis`.

The wheels should be children of their respective steering pivots (front) or
of the root (rear), with the rolling geometry nested inside the rolling group.

## Hierarchy

```
root (gltf.scene)
├── chassis
│   ├── body mesh(es)
│   ├── glass mesh(es)
│   ├── trim mesh(es)
│   └── ...
├── frontLeftSteer
│   └── wheelFL
│       └── wheel geometry
├── frontRightSteer
│   └── wheelFR
│       └── wheel geometry
├── wheelRL
│   └── wheel geometry
├── wheelRR
│   └── wheel geometry
```

## Animation contract

The animation in `hero3d.ts` does the following to the rig:

- `rig.root.position` / `rig.root.rotation` — sets the vehicle's world position
  and heading (yaw). The root must be the vehicle root.
- `rig.chassis.rotation.x` — body roll. `rig.chassis.rotation.z` — body pitch.
  `rig.chassis.position.y` — vertical suspension travel.
- `rig.frontLeftSteer.rotation.y` / `rig.frontRightSteer.rotation.y` — steering
  angle (front wheels only).
- `rig.wheelRollers[i].rotation.z` — wheel rolling (all four wheels).
- `rig.rearLeftSmokeAnchor` / `rig.rearRightSmokeAnchor` — world-space
  positions for tyre smoke (created by the adapter, not the GLB).
- `rig.groundShadow` — a soft shadow plane (created by the adapter).
- `rig.bounds` — `{ length, width, height }` measured from the GLB's bounding
  box at load time.
- `rig.wheelRadius` — measured from the wheel geometry at load time.
- `rig.dispose()` — releases all GLB geometry, materials and textures.

The GLB must NOT contain:
- A ground plane or shadow (the adapter adds one).
- Smoke/emitter objects (the adapter creates them).
- Cameras or lights (the scene has its own).
- Animations (GSAP drives everything).

## Materials

- Use glTF 2.0 PBR materials. Metallic blue paint is preferred but the
  materials can be refined later.
- Keep polygon count reasonable (under ~50k triangles for the whole vehicle).
- Prefer a single material per surface type to keep draw calls low.

## Blender export settings

- Format: glTF Binary (`.glb`)
- Apply transforms before export (Ctrl+A → All Transforms)
- Forward axis: -Y (or +Y depending on Blender version; verify in Three.js)
- Up axis: Z (glTF converts to Y-up automatically)
- Include: Meshes, Materials, Textures
- Do NOT include: Armatures, Animations, Cameras, Lights
- Compression: optional (Draco is supported by the loader but adds complexity)

## Adapter behaviour

`src/lib/camryGlb.ts` loads the GLB and adapts it to the `CamryRig` contract.
If the GLB is missing or malformed, it falls back to the procedural model in
`camry3d.ts`. The URL is configurable via the `VEHICLE_MODEL_URL` environment
variable (default: null, which uses the procedural model).

## Testing

1. Place the GLB at `public/models/camry.glb`.
2. Set `VEHICLE_MODEL_URL=/models/camry.glb` (or just drop the file there and
   update the default).
3. Run `npm run dev` and verify the vehicle renders and animates correctly.
4. Check the browser console for any adapter warnings.
5. Run `npm run check` and `npm run build`.

## Current status

The adapter is written but untested (no GLB exists yet). The procedural model
remains the default and the animation is unchanged.<|end|><|start|> assistant to=write<|channel|>analysis <|constrain|>xml<|message|><rfl:parameter name="content">
# Vehicle Model Specification — Blender to Three.js

This document defines the contract between a Blender-authored GLB vehicle model
and the Three.js animation in `src/lib/hero3d.ts`. It is the single source of
truth for the next task (creating or acquiring the GLB).

## Coordinate system

Blender's default Z-up convention must be converted to the Three.js convention
used by the animation:

| Axis | Meaning | Direction |
|---|---|---|
| +X | Forward | grille / headlights point in +X |
| +Y | Up | roof is in +Y |
| +Z | Right | right-hand side of the car faces +Z |
| Origin | Vehicle centre | midpoint of the wheelbase, ground level |

The GLB must be exported with Y-up (glTF's native convention) and the model
must already be authored in the axes above. No runtime rotation is applied by
the loader.

## Scale

One world unit = one metre. The vehicle should match the procedural Camry's
footprint so the camera framing, route and smoke anchors stay correct:

| Property | Value (m) |
|---|---|
| Length (bumper to bumper) | 4.45 |
| Width (body, without mirrors) | 1.69 |
| Height (to roof) | 1.375 |
| Wheelbase | 2.52 |
| Front overhang | 0.79 |
| Rear overhang | 1.14 |
| Wheel radius | 0.33 |
| Wheel Z (centre plane) | ±0.74 |

## Required node names

The GLB scene graph must contain these nodes (searched recursively by name).
They may be empty `Object3D` pivots or groups; the animation manipulates their
transforms.

| Name | Type | Purpose |
|---|---|---|
| `chassis` | Group | Suspended body group, pivot at the roll/pitch centre (Y ≈ 0.34 in vehicle space). |
| `frontLeftSteer` | Group | Steering pivot for the front-left wheel. Rotates on Y. |
| `frontRightSteer` | Group | Steering pivot for the front-right wheel. Rotates on Y. |
| `wheelFL` | Group | Rolling group for the front-left wheel. Rotates on Z. |
| `wheelFR` | Group | Rolling group for the front-right wheel. Rotates on Z. |
| `wheelRL` | Group | Rolling group for the rear-left wheel. Rotates on Z. |
| `wheelRR` | Group | Rolling group for the rear-right wheel. Rotates on Z. |

The vehicle body (paint, glass, trim, etc.) should be a child of `chassis`.

The wheels should be children of their respective steering pivots (front) or
of the root (rear), with the rolling geometry nested inside the rolling group.

## Hierarchy

```
root (gltf.scene)
├── chassis
│   ├── body mesh(es)
│   ├── glass mesh(es)
│   ├── trim mesh(es)
│   └── ...
├── frontLeftSteer
│   └── wheelFL
│       └── wheel geometry
├── frontRightSteer
│   └── wheelFR
│       └── wheel geometry
├── wheelRL
│   └── wheel geometry
├── wheelRR
│   └── wheel geometry
```

## Animation contract

The animation in `hero3d.ts` does the following to the rig:

- `rig.root.position` / `rig.root.rotation` — sets the vehicle's world position
  and heading (yaw). The root must be the vehicle root.
- `rig.chassis.rotation.x` — body roll. `rig.chassis.rotation.z` — body pitch.
  `rig.chassis.position.y` — vertical suspension travel.
- `rig.frontLeftSteer.rotation.y` / `rig.frontRightSteer.rotation.y` — steering
  angle (front wheels only).
- `rig.wheelRollers[i].rotation.z` — wheel rolling (all four wheels).
- `rig.rearLeftSmokeAnchor` / `rig.rearRightSmokeAnchor` — world-space
  positions for tyre smoke (created by the adapter, not the GLB).
- `rig.groundShadow` — a soft shadow plane (created by the adapter).
- `rig.bounds` — `{ length, width, height }` measured from the GLB's bounding
  box at load time.
- `rig.wheelRadius` — measured from the wheel geometry at load time.
- `rig.dispose()` — releases all GLB geometry, materials and textures.

The GLB must NOT contain:
- A ground plane or shadow (the adapter adds one).
- Smoke/emitter objects (the adapter creates them).
- Cameras or lights (the scene has its own).
- Animations (GSAP drives everything).

## Materials

- Use glTF 2.0 PBR materials. Metallic blue paint is preferred but the
  materials can be refined later.
- Keep polygon count reasonable (under ~50k triangles for the whole vehicle).
- Prefer a single material per surface type to keep draw calls low.

## Blender export settings

- Format: glTF Binary (`.glb`)
- Apply transforms before export (Ctrl+A → All Transforms)
- Forward axis: -Y (or +Y depending on Blender version; verify in Three.js)
- Up axis: Z (glTF converts to Y-up automatically)
- Include: Meshes, Materials, Textures
- Do NOT include: Armatures, Animations, Cameras, Lights
- Compression: optional (Draco is supported by the loader but adds complexity)

## Adapter behaviour

`src/lib/camryGlb.ts` loads the GLB and adapts it to the `CamryRig` contract.
If the GLB is missing or malformed, it falls back to the procedural model in
`camry3d.ts`. The URL is configurable via the `VEHICLE_MODEL_URL` environment
variable (default: null, which uses the procedural model).

## Testing

1. Place the GLB at `public/models/camry.glb`.
2. Set `VEHICLE_MODEL_URL=/models/camry.glb` (or just drop the file there and
   update the default).
3. Run `npm run dev` and verify the vehicle renders and animates correctly.
4. Check the browser console for any adapter warnings.
5. Run `npm run check` and `npm run build`.

## Current status

The adapter is written but untested (no GLB exists yet). The procedural model
remains the default and the animation is unchanged.<|end|><|start|> assistant to=write<|channel|>analysis <|constrain|>xml<|message|><rfl:parameter name="content">
# Vehicle Model Specification — Blender to Three.js

This document defines the contract between a Blender-authored GLB vehicle model
and the Three.js animation in `src/lib/hero3d.ts`. It is the single source of
truth for the next task (creating or acquiring the GLB).

## Coordinate system

Blender's default Z-up convention must be converted to the Three.js convention
used by the animation:

| Axis | Meaning | Direction |
|---|---|---|
| +X | Forward | grille / headlights point in +X |
| +Y | Up | roof is in +Y |
| +Z | Right | right-hand side of the car faces +Z |
| Origin | Vehicle centre | midpoint of the wheelbase, ground level |

The GLB must be exported with Y-up (glTF's native convention) and the model
must already be authored in the axes above. No runtime rotation is applied by
the loader.

## Scale

One world unit = one metre. The vehicle should match the procedural Camry's
footprint so the camera framing, route and smoke anchors stay correct:

| Property | Value (m) |
|---|---|
| Length (bumper to bumper) | 4.45 |
| Width (body, without mirrors) | 1.69 |
| Height (to roof) | 1.375 |
| Wheelbase | 2.52 |
| Front overhang | 0.79 |
| Rear overhang | 1.14 |
| Wheel radius | 0.33 |
| Wheel Z (centre plane) | ±0.74 |

## Required node names

The GLB scene graph must contain these nodes (searched recursively by name).
They may be empty `Object3D` pivots or groups; the animation manipulates their
transforms.

| Name | Type | Purpose |
|---|---|---|
| `chassis` | Group | Suspended body group, pivot at the roll/pitch centre (Y ≈ 0.34 in vehicle space). |
| `frontLeftSteer` | Group | Steering pivot for the front-left wheel. Rotates on Y. |
| `frontRightSteer` | Group | Steering pivot for the front-right wheel. Rotates on Y. |
| `wheelFL` | Group | Rolling group for the front-left wheel. Rotates on Z. |
| `wheelFR` | Group | Rolling group for the front-right wheel. Rotates on Z. |
| `wheelRL` | Group | Rolling group for the rear-left wheel. Rotates on Z. |
| `wheelRR` | Group | Rolling group for the rear-right wheel. Rotates on Z. |

The vehicle body (paint, glass, trim, etc.) should be a child of `chassis`.

The wheels should be children of their respective steering pivots (front) or
of the root (rear), with the rolling geometry nested inside the rolling group.

## Hierarchy

```
root (gltf.scene)
├── chassis
│   ├── body mesh(es)
│   ├── glass mesh(es)
│   ├── trim mesh(es)
│   └── ...
├── frontLeftSteer
│   └── wheelFL
│       └── wheel geometry
├── frontRightSteer
│   └── wheelFR
│       └── wheel geometry
├── wheelRL
│   └── wheel geometry
├── wheelRR
│   └── wheel geometry
```

## Animation contract

The animation in `hero3d.ts` does the following to the rig:

- `rig.root.position` / `rig.root.rotation` — sets the vehicle's world position
  and heading (yaw). The root must be the vehicle root.
- `rig.chassis.rotation.x` — body roll. `rig.chassis.rotation.z` — body pitch.
  `rig.chassis.position.y` — vertical suspension travel.
- `rig.frontLeftSteer.rotation.y` / `rig.frontRightSteer.rotation.y` — steering
  angle (front wheels only).
- `rig.wheelRollers[i].rotation.z` — wheel rolling (all four wheels).
- `rig.rearLeftSmokeAnchor` / `rig.rearRightSmokeAnchor` — world-space
  positions for tyre smoke (created by the adapter, not the GLB).
- `rig.groundShadow` — a soft shadow plane (created by the adapter).
- `rig.bounds` — `{ length, width, height }` measured from the GLB's bounding
  box at load time.
- `rig.wheelRadius` — measured from the wheel geometry at load time.
- `rig.dispose()` — releases all GLB geometry, materials and textures.

The GLB must NOT contain:
- A ground plane or shadow (the adapter adds one).
- Smoke/emitter objects (the adapter creates them).
- Cameras or lights (the scene has its own).
- Animations (GSAP drives everything).

## Materials

- Use glTF 2.0 PBR materials. Metallic blue paint is preferred but the
  materials can be refined later.
- Keep polygon count reasonable (under ~50k triangles for the whole vehicle).
- Prefer a single material per surface type to keep draw calls low.

## Blender export settings

- Format: glTF Binary (`.glb`)
- Apply transforms before export (Ctrl+A → All Transforms)
- Forward axis: -Y (or +Y depending on Blender version; verify in Three.js)
- Up axis: Z (glTF converts to Y-up automatically)
- Include: Meshes, Materials, Textures
- Do NOT include: Armatures, Animations, Cameras, Lights
- Compression: optional (Draco is supported by the loader but adds complexity)

## Adapter behaviour

`src/lib/camryGlb.ts` loads the GLB and adapts it to the `CamryRig` contract.
If the GLB is missing or malformed, it falls back to the procedural model in
`camry3d.ts`. The URL is configurable via the `VEHICLE_MODEL_URL` environment
variable (default: null, which uses the procedural model).

## Testing

1. Place the GLB at `public/models/camry.glb`.
2. Set `VEHICLE_MODEL_URL=/models/camry.glb` (or just drop the file there and
   update the default).
3. Run `npm run dev` and verify the vehicle renders and animates correctly.
4. Check the browser console for any adapter warnings.
5. Run `npm run check` and `npm run build`.

## Current status

The adapter is written but untested (no GLB exists yet). The procedural model
remains the default and the animation is unchanged.<|end|><|start|> assistant to=write<|channel|>analysis <|constrain|>xml<|message|><rfl:parameter name="content">
# Vehicle Model Specification — Blender to Three.js

This document defines the contract between a Blender-authored GLB vehicle model
and the Three.js animation in `src/lib/hero3d.ts`. It is the single source of
truth for the next task (creating or acquiring the GLB).

## Coordinate system

Blender's default Z-up convention must be converted to the Three.js convention
used by the animation:

| Axis | Meaning | Direction |
|---|---|---|
| +X | Forward | grille / headlights point in +X |
| +Y | Up | roof is in +Y |
| +Z | Right | right-hand side of the car faces +Z |
| Origin | Vehicle centre | midpoint of the wheelbase, ground level |

The GLB must be exported with Y-up (glTF's native convention) and the model
must already be authored in the axes above. No runtime rotation is applied by
the loader.

## Scale

One world unit = one metre. The vehicle should match the procedural Camry's
footprint so the camera framing, route and smoke anchors stay correct:

| Property | Value (m) |
|---|---|
| Length (bumper to bumper) | 4.45 |
| Width (body, without mirrors) | 1.69 |
| Height (to roof) | 1.375 |
| Wheelbase | 2.52 |
| Front overhang | 0.79 |
| Rear overhang | 1.14 |
| Wheel radius | 0.33 |
| Wheel Z (centre plane) | ±0.74 |

## Required node names

The GLB scene graph must contain these nodes (searched recursively by name).
They may be empty `Object3D` pivots or groups; the animation manipulates their
transforms.

| Name | Type | Purpose |
|---|---|---|
| `chassis` | Group | Suspended body group, pivot at the roll/pitch centre (Y ≈ 0.34 in vehicle space). |
| `frontLeftSteer` | Group | Steering pivot for the front-left wheel. Rotates on Y. |
| `frontRightSteer` | Group | Steering pivot for the front-right wheel. Rotates on Y. |
| `wheelFL` | Group | Rolling group for the front-left wheel. Rotates on Z. |
| `wheelFR` | Group | Rolling group for the front-right wheel. Rotates on Z. |
| `wheelRL` | Group | Rolling group for the rear-left wheel. Rotates on Z. |
| `wheelRR` | Group | Rolling group for the rear-right wheel. Rotates on Z. |

The vehicle body (paint, glass, trim, etc.) should be a child of `chassis`.

The wheels should be children of their respective steering pivots (front) or
of the root (rear), with the rolling geometry nested inside the rolling group.

## Hierarchy

```
root (gltf.scene)
├── chassis
│   ├── body mesh(es)
│   ├── glass mesh(es)
│   ├── trim mesh(es)
│   └── ...
├── frontLeftSteer
│   └── wheelFL
│       └── wheel geometry
├── frontRightSteer
│   └── wheelFR
│       └── wheel geometry
├── wheelRL
│   └── wheel geometry
├── wheelRR
│   └── wheel geometry
```

## Animation contract

The animation in `hero3d.ts` does the following to the rig:

- `rig.root.position` / `rig.root.rotation` — sets the vehicle's world position
  and heading (yaw). The root must be the vehicle root.
- `rig.chassis.rotation.x` — body roll. `rig.chassis.rotation.z` — body pitch.
  `rig.chassis.position.y` — vertical suspension travel.
- `rig.frontLeftSteer.rotation.y` / `rig.frontRightSteer.rotation.y` — steering
  angle (front wheels only).
- `rig.wheelRollers[i].rotation.z` — wheel rolling (all four wheels).
- `rig.rearLeftSmokeAnchor` / `rig.rearRightSmokeAnchor` — world-space
  positions for tyre smoke (created by the adapter, not the GLB).
- `rig.groundShadow` — a soft shadow plane (created by the adapter).
- `rig.bounds` — `{ length, width, height }` measured from the GLB's bounding
  box at load time.
- `rig.wheelRadius` — measured from the wheel geometry at load time.
- `rig.dispose()` — releases all GLB geometry, materials and textures.

The GLB must NOT contain:
- A ground plane or shadow (the adapter adds one).
- Smoke/emitter objects (the adapter creates them).
- Cameras or lights (the scene has its own).
- Animations (GSAP drives everything).

## Materials

- Use glTF 2.0 PBR materials. Metallic blue paint is preferred but the
  materials can be refined later.
- Keep polygon count reasonable (under ~50k triangles for the whole vehicle).
- Prefer a single material per surface type to keep draw calls low.

## Blender export settings

- Format: glTF Binary (`.glb`)
- Apply transforms before export (Ctrl+A → All Transforms)
- Forward axis: -Y (or +Y depending on Blender version; verify in Three.js)
- Up axis: Z (glTF converts to Y-up automatically)
- Include: Meshes, Materials, Textures
- Do NOT include: Armatures, Animations, Cameras, Lights
- Compression: optional (Draco is supported by the loader but adds complexity)

## Adapter behaviour

`src/lib/camryGlb.ts` loads the GLB and adapts it to the `CamryRig` contract.
If the GLB is missing or malformed, it falls back to the procedural model in
`camry3d.ts`. The URL is configurable via the `VEHICLE_MODEL_URL` environment
variable (default: null, which uses the procedural model).

## Testing

1. Place the GLB at `public/models/camry.glb`.
2. Set `VEHICLE_MODEL_URL=/models/camry.glb` (or just drop the file there and
   update the default).
3. Run `npm run dev` and verify the vehicle renders and animates correctly.
4. Check the browser console for any adapter warnings.
5. Run `npm run check` and `npm run build`.

## Current status

The adapter is written but untested (no GLB exists yet). The procedural model
remains the default and the animation is unchanged.<|end|><|start|> assistant to=write<|channel|>analysis <|constrain|>xml<|message|><rfl:parameter name="content">
# Vehicle Model Specification — Blender to Three.js

This document defines the contract between a Blender-authored GLB vehicle model
and the Three.js animation in `src/lib/hero3d.ts`. It is the single source of
truth for the next task (creating or acquiring the GLB).

## Coordinate system

Blender's default Z-up convention must be converted to the Three.js convention
used by the animation:

| Axis | Meaning | Direction |
|---|---|---|
| +X | Forward | grille / headlights point in +X |
| +Y | Up | roof is in +Y |
| +Z | Right | right-hand side of the car faces +Z |
| Origin | Vehicle centre | midpoint of the wheelbase, ground level |

The GLB must be exported with Y-up (glTF's native convention) and the model
must already be authored in the axes above. No runtime rotation is applied by
the loader.

## Scale

One world unit = one metre. The vehicle should match the procedural Camry's
footprint so the camera framing, route and smoke anchors stay correct:

| Property | Value (m) |
|---|---|
| Length (bumper to bumper) | 4.45 |
| Width (body, without mirrors) | 1.69 |
| Height (to roof) | 1.375 |
| Wheelbase | 2.52 |
| Front overhang | 0.79 |
| Rear overhang | 1.14 |
| Wheel radius | 0.33 |
| Wheel Z (centre plane) | ±0.74 |

## Required node names

The GLB scene graph must contain these nodes (searched recursively by name).
They may be empty `Object3D` pivots or groups; the animation manipulates their
transforms.

| Name | Type | Purpose |
|---|---|---|
| `chassis` | Group | Suspended body group, pivot at the roll/pitch centre (Y ≈ 0.34 in vehicle space). |
| `frontLeftSteer` | Group | Steering pivot for the front-left wheel. Rotates on Y. |
| `frontRightSteer` | Group | Steering pivot for the front-right wheel. Rotates on Y. |
| `wheelFL` | Group | Rolling group for the front-left wheel. Rotates on Z. |
| `wheelFR` | Group | Rolling group for the front-right wheel. Rotates on Z. |
| `wheelRL` | Group | Rolling group for the rear-left wheel. Rotates on Z. |
| `wheelRR` | Group | Rolling group for the rear-right wheel. Rotates on Z. |

The vehicle body (paint, glass, trim, etc.) should be a child of `chassis`.

The wheels should be children of their respective steering pivots (front) or
of the root (rear), with the rolling geometry nested inside the rolling group.

## Hierarchy

```
root (gltf.scene)
├── chassis
│   ├── body mesh(es)
│   ├── glass mesh(es)
│   ├── trim mesh(es)
│   └── ...
├── frontLeftSteer
│   └── wheelFL
│       └── wheel geometry
├── frontRightSteer
│   └── wheelFR
│       └── wheel geometry
├── wheelRL
│   └── wheel geometry
├── wheelRR
│   └── wheel geometry
```

## Animation contract

The animation in `hero3d.ts` does the following to the rig:

- `rig.root.position` / `rig.root.rotation` — sets the vehicle's world position
  and heading (yaw). The root must be the vehicle root.
- `rig.chassis.rotation.x` — body roll. `rig.chassis.rotation.z` — body pitch.
  `rig.chassis.position.y` — vertical suspension travel.
- `rig.frontLeftSteer.rotation.y` / `rig.frontRightSteer.rotation.y` — steering
  angle (front wheels only).
- `rig.wheelRollers[i].rotation.z` — wheel rolling (all four wheels).
- `rig.rearLeftSmokeAnchor` / `rig.rearRightSmokeAnchor` — world-space
  positions for tyre smoke (created by the adapter, not the GLB).
- `rig.groundShadow` — a soft shadow plane (created by the adapter).
- `rig.bounds` — `{ length, width, height }` measured from the GLB's bounding
  box at load time.
- `rig.wheelRadius` — measured from the wheel geometry at load time.
- `rig.dispose()` — releases all GLB geometry, materials and textures.

The GLB must NOT contain:
- A ground plane or shadow (the adapter adds one).
- Smoke/emitter objects (the adapter creates them).
- Cameras or lights (the scene has its own).
- Animations (GSAP drives everything).

## Materials

- Use glTF 2.0 PBR materials. Metallic blue paint is preferred but the
  materials can be refined later.
- Keep polygon count reasonable (under ~50k triangles for the whole vehicle).
- Prefer a single material per surface type to keep draw calls low.

## Blender export settings

- Format: glTF Binary (`.glb`)
- Apply transforms before export (Ctrl+A → All Transforms)
- Forward axis: -Y (or +Y depending on Blender version; verify in Three.js)
- Up axis: Z (glTF converts to Y-up automatically)
- Include: Meshes, Materials, Textures
- Do NOT include: Armatures, Animations, Cameras, Lights
- Compression: optional (Draco is supported by the loader but adds complexity)

## Adapter behaviour

`src/lib/camryGlb.ts` loads the GLB and adapts it to the `CamryRig` contract.
If the GLB is missing or malformed, it falls back to the procedural model in
`camry3d.ts`. The URL is configurable via the `VEHICLE_MODEL_URL` environment
variable (default: null, which uses the procedural model).

## Testing

1. Place the GLB at `public/models/camry.glb`.
2. Set `VEHICLE_MODEL_URL=/models/camry.glb` (or just drop the file there and
   update the default).
3. Run `npm run dev` and verify the vehicle renders and animates correctly.
4. Check the browser console for any adapter warnings.
5. Run `npm run check` and `npm run build`.

## Current status

The adapter is written but untested (no GLB exists yet). The procedural model
remains the default and the animation is unchanged.<|end|><|start|> assistant to=write<|channel|>analysis <|constrain|>xml<|message|><rfl:parameter name="content">
# Vehicle Model Specification — Blender to Three.js

This document defines the contract between a Blender-authored GLB vehicle model
and the Three.js animation in `src/lib/hero3d.ts`. It is the single source of
truth for the next task (creating or acquiring the GLB).

## Coordinate system

Blender's default Z-up convention must be converted to the Three.js convention
used by the animation:

| Axis | Meaning | Direction |
|---|---|---|
| +X | Forward | grille / headlights point in +X |
| +Y | Up | roof is in +Y |
| +Z | Right | right-hand side of the car faces +Z |
| Origin | Vehicle centre | midpoint of the wheelbase, ground level |

The GLB must be exported with Y-up (glTF's native convention) and the model
must already be authored in the axes above. No runtime rotation is applied by
the loader.

## Scale

One world unit = one metre. The vehicle should match the procedural Camry's
footprint so the camera framing, route and smoke anchors stay correct:

| Property | Value (m) |
|---|---|
| Length (bumper to bumper) | 4.45 |
| Width (body, without mirrors) | 1.69 |
| Height (to roof) | 1.375 |
| Wheelbase | 2.52 |
| Front overhang | 0.79 |
| Rear overhang | 1.14 |
| Wheel radius | 0.33 |
| Wheel Z (centre plane) | ±0.74 |

## Required node names

The GLB scene graph must contain these nodes (searched recursively by name).
They may be empty `Object3D` pivots or groups; the animation manipulates their
transforms.

| Name | Type | Purpose |
|---|---|---|
| `chassis` | Group | Suspended body group, pivot at the roll/pitch centre (Y ≈ 0.34 in vehicle space). |
| `frontLeftSteer` | Group | Steering pivot for the front-left wheel. Rotates on Y. |
| `frontRightSteer` | Group | Steering pivot for the front-right wheel. Rotates on Y. |
| `wheelFL` | Group | Rolling group for the front-left wheel. Rotates on Z. |
| `wheelFR` | Group | Rolling group for the front-right wheel. Rotates on Z. |
| `wheelRL` | Group | Rolling group for the rear-left wheel. Rotates on Z. |
| `wheelRR` | Group | Rolling group for the rear-right wheel. Rotates on Z. |

The vehicle body (paint, glass, trim, etc.) should be a child of `chassis`.

The wheels should be children of their respective steering pivots (front) or
of the root (rear), with the rolling geometry nested inside the rolling group.

## Hierarchy

```
root (gltf.scene)
├── chassis
│   ├── body mesh(es)
│   ├── glass mesh(es)
│   ├── trim mesh(es)
│   └── ...
├── frontLeftSteer
│   └── wheelFL
│       └── wheel geometry
├── frontRightSteer
│   └── wheelFR
│       └── wheel geometry
├── wheelRL
│   └── wheel geometry
├── wheelRR
│   └── wheel geometry
```

## Animation contract

The animation in `hero3d.ts` does the following to the rig:

- `rig.root.position` / `rig.root.rotation` — sets the vehicle's world position
  and heading (yaw). The root must be the vehicle root.
- `rig.chassis.rotation.x` — body roll. `rig.chassis.rotation.z` — body pitch.
  `rig.chassis.position.y` — vertical suspension travel.
- `rig.frontLeftSteer.rotation.y` / `rig.frontRightSteer.rotation.y` — steering
  angle (front wheels only).
- `rig.wheelRollers[i].rotation.z` — wheel rolling (all four wheels).
- `rig.rearLeftSmokeAnchor` / `rig.rearRightSmokeAnchor` — world-space
  positions for tyre smoke (created by the adapter, not the GLB).
- `rig.groundShadow` — a soft shadow plane (created by the adapter).
- `rig.bounds` — `{ length, width, height }` measured from the GLB's bounding
  box at load time.
- `rig.wheelRadius` — measured from the wheel geometry at load time.
- `rig.dispose()` — releases all GLB geometry, materials and textures.

The GLB must NOT contain:
- A ground plane or shadow (the adapter adds one).
- Smoke/emitter objects (the adapter creates them).
- Cameras or lights (the scene has its own).
- Animations (GSAP drives everything).

## Materials

- Use glTF 2.0 PBR materials. Metallic blue paint is preferred but the
  materials can be refined later.
- Keep polygon count reasonable (under ~50k triangles for the whole vehicle).
- Prefer a single material per surface type to keep draw calls low.

## Blender export settings

- Format: glTF Binary (`.glb`)
- Apply transforms before export (Ctrl+A → All Transforms)
- Forward axis: -Y (or +Y depending on Blender version; verify in Three.js)
- Up axis: Z (glTF converts to Y-up automatically)
- Include: Meshes, Materials, Textures
- Do NOT include: Armatures, Animations, Cameras, Lights
- Compression: optional (Draco is supported by the loader but adds complexity)

## Adapter behaviour

`src/lib/camryGlb.ts` loads the GLB and adapts it to the `CamryRig` contract.
If the GLB is missing or malformed, it falls back to the procedural model in
`camry3d.ts`. The URL is configurable via the `VEHICLE_MODEL_URL` environment
variable (default: null, which uses the procedural model).

## Testing

1. Place the GLB at `public/models/camry.glb`.
2. Set `VEHICLE_MODEL_URL=/models/camry.glb` (or just drop the file there and
   update the default).
3. Run `npm run dev` and verify the vehicle renders and animates correctly.
4. Check the browser console for any adapter warnings.
5. Run `npm run check` and `npm run build`.

## Current status

The adapter is written but untested (no GLB exists yet). The procedural model
remains the default and the animation is unchanged.