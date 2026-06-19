# Averziano Client

Lightweight, accessible MMO client. **Vite + TypeScript + Babylon.js**, talking
to the Phoenix backend over **Channels + Presence**. Validation with **Zod**,
control flow with **ts-pattern**, utilities from **es-toolkit**.

## Commands

```bash
pnpm install     # install dependencies
pnpm dev         # dev server on http://localhost:5173 (proxies /socket to :4000)
pnpm build       # type-check + production build
pnpm preview     # preview the production build
pnpm typecheck   # type-check only
pnpm format      # prettier
```

Run the Phoenix backend (`mix phx.server`, port 4000) alongside `pnpm dev`; the
Vite dev server proxies the `/socket` websocket to it.

## Layout

```
src/
  config.ts            Zod-validated runtime config (socket URL, world topic)
  main.ts              Entry point — wires scene, world, network, input
  a11y/announcer.ts    aria-live announcements for screen-reader users
  game/
    scene.ts           Babylon engine, camera, light, ground, render loop
    world.ts           Avatar meshes reconciled against server state
    input.ts           Keyboard → discrete move deltas (accessible controls)
  net/
    protocol.ts        Zod schemas + discriminated union for channel events
    connection.ts      Phoenix Socket/Channel join + ts-pattern dispatch
```

## Protocol

The client joins the `world:lobby` topic. Server events (`world:state`,
`player:joined`, `player:left`, `player:moved`) are parsed against a Zod
discriminated union and dispatched exhaustively via ts-pattern. The client
pushes `move` messages with the target ground position.
