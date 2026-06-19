import { ArcRotateCamera } from "@babylonjs/core/Cameras/arcRotateCamera";
import type { AbstractEngine } from "@babylonjs/core/Engines/abstractEngine";
import { HemisphericLight } from "@babylonjs/core/Lights/hemisphericLight";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { Color3 } from "@babylonjs/core/Maths/math.color";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { AbstractMesh } from "@babylonjs/core/Meshes/abstractMesh";
import { CreateGround } from "@babylonjs/core/Meshes/Builders/groundBuilder";
import { Scene } from "@babylonjs/core/scene";

export interface GameScene {
  readonly engine: AbstractEngine;
  readonly scene: Scene;
  readonly camera: ArcRotateCamera;
  dispose(): void;
}

/** Builds the scene, camera, light and (static, frozen) ground; starts rendering. */
export function createScene(engine: AbstractEngine): GameScene {
  const scene = new Scene(engine);

  // Babylon defaults to a left-handed coordinate system; we keep it.
  // No hover interactivity, so skip the per-move scene pick.
  scene.skipPointerMovePicking = true;
  // autoClear / autoClearDepthAndStencil stay enabled on purpose: the world
  // doesn't fill the viewport (sky shows through) and we draw in 3D, so both
  // the colour and depth buffers must be cleared each frame to avoid smearing.

  const camera = new ArcRotateCamera(
    "camera",
    -Math.PI / 2,
    Math.PI / 3,
    24,
    Vector3.Zero(),
    scene,
  );
  camera.attachControl();
  camera.lowerRadiusLimit = 8;
  camera.upperRadiusLimit = 60;
  camera.maxZ = 1000;

  const light = new HemisphericLight("light", new Vector3(0, 1, 0), scene);
  light.intensity = 0.9;

  createGround(scene);

  engine.runRenderLoop(() => scene.render());
  const onResize = () => engine.resize();
  window.addEventListener("resize", onResize);

  return {
    engine,
    scene,
    camera,
    dispose: () => {
      window.removeEventListener("resize", onResize);
      engine.dispose();
    },
  };
}

/** The ground never moves, so we freeze everything the engine would recompute. */
function createGround(scene: Scene): void {
  const ground = CreateGround("ground", { width: 50, height: 50 }, scene);

  const material = new StandardMaterial("ground", scene);
  material.diffuseColor = new Color3(0.16, 0.18, 0.22);
  material.freeze();
  ground.material = material;

  ground.isPickable = false;
  ground.cullingStrategy = AbstractMesh.CULLINGSTRATEGY_BOUNDINGSPHERE_ONLY;
  ground.doNotSyncBoundingInfo = true;
  ground.freezeWorldMatrix();
}
