import "@/styles.css";
import { Announcer } from "@/a11y/announcer";
import { createEngine } from "@/game/engine";
import { bindKeyboard } from "@/game/input";
import { createScene } from "@/game/scene";
import { World } from "@/game/world";
import { connect } from "@/net/connection";

const canvas = document.getElementById("render-canvas");
if (!(canvas instanceof HTMLCanvasElement)) {
  throw new Error("Missing #render-canvas element");
}

const announcer = Announcer.fromDom();
const engine = await createEngine(canvas);
const game = createScene(engine);
const world = new World(game.scene);
const connection = connect(world, announcer);

// Local target position; arrow keys nudge it and we push the new spot upstream.
const target = { x: 0, z: 0 };
const unbind = bindKeyboard((delta) => {
  target.x += delta.x;
  target.z += delta.z;
  connection.move({ x: target.x, z: target.z });
});

window.addEventListener("beforeunload", () => {
  unbind();
  connection.disconnect();
  game.dispose();
});
