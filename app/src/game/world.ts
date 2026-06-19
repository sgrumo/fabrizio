import { Color3 } from "@babylonjs/core/Maths/math.color";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { CreateCapsule } from "@babylonjs/core/Meshes/Builders/capsuleBuilder";
import type { Mesh } from "@babylonjs/core/Meshes/mesh";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import type { Scene } from "@babylonjs/core/scene";
import { keyBy } from "es-toolkit";
import type { Player, Vec3 } from "@/net/protocol";

/** A deterministic hue per player id so avatars are visually distinguishable. */
function colorFor(id: string): Color3 {
  const hash = [...id].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return Color3.FromHSV((hash * 47) % 360, 0.6, 0.9);
}

/**
 * Owns the set of avatar meshes and reconciles them against server state.
 * Meshes are keyed by player id; the network layer drives all mutations.
 */
export class World {
  private readonly scene: Scene;
  private readonly avatars = new Map<string, Mesh>();

  constructor(scene: Scene) {
    this.scene = scene;
  }

  /** Replace the whole roster with a snapshot, removing anyone absent. */
  sync(players: Player[]): void {
    const next = keyBy(players, (p) => p.id);
    for (const id of this.avatars.keys()) {
      if (!(id in next)) this.remove(id);
    }
    for (const p of players) this.upsert(p);
  }

  upsert(player: Player): void {
    const existing = this.avatars.get(player.id);
    const mesh = existing ?? this.spawn(player);
    mesh.position.set(player.position.x, player.position.y, player.position.z);
  }

  move(id: string, position: Vec3): void {
    const mesh = this.avatars.get(id);
    mesh?.position.set(position.x, position.y, position.z);
  }

  remove(id: string): void {
    const mesh = this.avatars.get(id);
    mesh?.dispose();
    this.avatars.delete(id);
  }

  private spawn(player: Player): Mesh {
    const mesh = CreateCapsule(`player:${player.id}`, { height: 2, radius: 0.5 }, this.scene);
    const material = new StandardMaterial(`mat:${player.id}`, this.scene);
    material.diffuseColor = colorFor(player.id);
    // Colour is assigned once and never changes, so freeze to skip dirty checks.
    material.freeze();
    mesh.material = material;
    mesh.position = new Vector3(player.position.x, player.position.y, player.position.z);
    this.avatars.set(player.id, mesh);
    return mesh;
  }
}
