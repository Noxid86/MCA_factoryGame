# Tile Rotation Plan

## What

Generate rotated tile images and conveyor animation frames at runtime from a single
base (down-facing) asset, instead of hand-drawing all 4 rotations in the tile editor.

Register the rotated conveyor tile images as proper MakeCode tile kinds so that
`scene.onOverlapTile` overlap triggers fire correctly for item movement logic.

---

## Why

**Asset burden:**
Each building type currently needs 4 tile columns in the tilemap (D, L, U, R).
Each conveyor animation direction needs 14 frames = 56 frames total for conveyors alone.
With runtime rotation, only the down-facing version needs to exist as an asset.
The other 3 directions are computed automatically.

**Consistency:**
Rotation logic lives in one place (`utils.rotateImage90CW`).
All building types benefit automatically — no per-type work needed.

**Overlap detection:**
MakeCode's `scene.onOverlapTile` works by tile kind (integer index), not by pixels.
Runtime-rotated images are unregistered by default, so overlap triggers won't fire.
Registering them explicitly via `scene.setTile` fixes this cleanly (Option B).

---

## How

### 1. Rotation utility (DONE — utils.ts)

```typescript
export function rotateImage90CW(src: Image): Image {
    let n = src.width  // assumes square tile
    let dst = image.create(n, n)
    for (let y = 0; y < n; y++) {
        for (let x = 0; x < n; x++) {
            dst.setPixel(n - 1 - y, x, src.getPixel(x, y))
        }
    }
    return dst
}
```

Direction mapping from base (D = 0 rotations):
- `tile_imgs[0]` = D = base
- `tile_imgs[1]` = L = 3 × 90° CW (270°)
- `tile_imgs[2]` = U = 2 × 90° CW (180°)
- `tile_imgs[3]` = R = 1 × 90° CW (90°)

Matches `Direction.numberDir` ordering: [D=0, L=1, U=2, R=3]

### 2. Building.getTileImgs() (DONE — buildings.ts)

Load only the base tile (assetCol, assetRow) and generate the other 3:

```typescript
getTileImgs(assetCol: number, assetRow: number): Image[] {
    let base = tiles.getTileImage(tiles.getTileLocation(assetCol, assetRow))
    let r90  = utils.rotateImage90CW(base)
    let r180 = utils.rotateImage90CW(r90)
    let r270 = utils.rotateImage90CW(r180)
    return [base, r270, r180, r90]  // [D, L, U, R]
}
```

Building subclass constructors do not need to change.
The 3 extra tile columns per building type in the tilemap are now unused (can be
cleaned up later but are harmless).

### 3. ConveyorAnim directional frame sets (DONE — buildings.ts)

ConveyorAnim already updated to hold 4 frame sets and 4 sprite lists indexed by
`Direction.numberDir`. Loads 13 base frames and rotates them into D/L/U/R sets.
`register(sprite, dir)` and `unregister(sprite, dir)` now take direction.

### 4. Conveyor hooks (TODO — buildings.ts)

Update `Conveyor` class to pass `this.rotation` into ConveyorAnim:

```typescript
getDecorationFrames(): Image[] {
    return ConveyorAnim.getFramesForDir(this.rotation)
}
onDecorationPlaced(sprite: Sprite) {
    ConveyorAnim.register(sprite, this.rotation)
}
onDecorationRemoved(sprite: Sprite) {
    ConveyorAnim.unregister(sprite, this.rotation)
}
```

### 5. Tile kind registration for overlap detection (TODO — buildings.ts)

Only conveyors need overlap detection. Add a lazy initializer on Conveyor that
registers each of its 4 rotated tile images as MakeCode tile kinds.

Use a safe index range (start at 200) to avoid conflicts with tilemap editor indices.

```typescript
namespace ConveyorTileKinds {
    let kinds: number[] = []   // indexed by Direction.numberDir
    let nextIdx = 200

    export function get(dir: Direction): number {
        if (kinds.length === 0) init()
        return kinds[dir.numberDir]
    }

    function init() {
        // tile_imgs order: [D, L, U, R] — needs a reference image set
        // Use a temporary Conveyor-like tile image source or share with ConveyorAnim frames
        let base = ConveyorAnim.getFramesForDir(Direction.D)[0]
        let imgs = [
            base,
            ConveyorAnim.getFramesForDir(Direction.L)[0],
            ConveyorAnim.getFramesForDir(Direction.U)[0],
            ConveyorAnim.getFramesForDir(Direction.R)[0]
        ]
        for (let img of imgs) {
            scene.setTile(nextIdx, img, false)
            kinds.push(nextIdx)
            nextIdx++
        }
    }
}
```

### 6. Conveyor.place() registration (TODO — buildings.ts)

After `tiles.setTileAt` places the visual tile, also call `scene.setTile` so
MakeCode maps the image at that location to the registered kind:

This may be handled automatically by `scene.setTile` registering the image globally —
needs testing to confirm whether `tiles.setTileAt(location, registeredImage)` correctly
resolves to the registered tile kind without additional calls.

### 7. Overlap handlers (TODO — main.ts or a conveyors.ts)

Set up one handler per conveyor direction. Direction is implicit in which kind fired:

```typescript
const ITEM_SPEED = 30

scene.onOverlapTile(SpriteKind.item, ConveyorTileKinds.get(Direction.D), function(sprite, loc) {
    sprite.vx = 0;  sprite.vy = ITEM_SPEED
})
scene.onOverlapTile(SpriteKind.item, ConveyorTileKinds.get(Direction.L), function(sprite, loc) {
    sprite.vx = -ITEM_SPEED;  sprite.vy = 0
})
scene.onOverlapTile(SpriteKind.item, ConveyorTileKinds.get(Direction.U), function(sprite, loc) {
    sprite.vx = 0;  sprite.vy = -ITEM_SPEED
})
scene.onOverlapTile(SpriteKind.item, ConveyorTileKinds.get(Direction.R), function(sprite, loc) {
    sprite.vx = ITEM_SPEED;  sprite.vy = 0
})
```

---

## Open questions before implementing TODOs

- Confirm that `tiles.setTileAt(location, registeredImage)` correctly triggers
  `scene.onOverlapTile` — needs a quick test with a single conveyor and item sprite.
- Decide where overlap handlers live (main.ts vs a dedicated file).
- Confirm index 200+ is safe — check tilemap asset count to ensure no conflict.
