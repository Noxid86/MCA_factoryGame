class Direction {
    alphaDir: string
    numberDir: number

    constructor(alpha: string) {
        this.alphaDir = alpha
        this.numberDir = ["d", "l", "u", "r"].indexOf(alpha)
    }

    static D = new Direction("d")
    static L = new Direction("l")
    static U = new Direction("u")
    static R = new Direction("r")
}

class Building {
    d_name: string
    b_type: string
    col: number
    row: number
    tile_imgs: Image[]
    rotation: Direction
    rotIndex: number
    description: string
    cost: number
    decorSprite: Sprite

    constructor(name: string, b_type: string, col: number, row: number, rotation: Direction, assetCol: number, assetRow: number) {
        this.b_type = b_type
        this.col = col
        this.row = row
        this.rotation = rotation
        this.rotIndex = this.rotation.numberDir
        this.tile_imgs = this.getTileImgs(assetCol, assetRow)
        this.description = 'this building has no description'
        this.cost = 100
        this.d_name = name
        this.decorSprite = null
    }

    getTileImgs(assetCol: number, assetRow: number) {
        return [
            tiles.getTileImage(tiles.getTileLocation(assetCol, assetRow)),
            tiles.getTileImage(tiles.getTileLocation(assetCol + 1, assetRow)),
            tiles.getTileImage(tiles.getTileLocation(assetCol + 2, assetRow)),
            tiles.getTileImage(tiles.getTileLocation(assetCol + 3, assetRow))
        ]
    }

    getDecorationFrames(): Image[] { return null }
    getDecorationInterval(): number { return 100 }
    getDecorationZ(): number { return 99 }

    onDecorationPlaced(sprite: Sprite) {
        let frames = this.getDecorationFrames()
        if (frames.length > 1) {
            animation.runImageAnimation(sprite, frames, this.getDecorationInterval(), true)
        }
    }

    onDecorationRemoved(sprite: Sprite) { }

    update() {
        // override in subclasses
    }

    place() {
        tiles.setTileAt(tiles.getTileLocation(this.col, this.row), this.tile_imgs[this.rotIndex])
        let frames = this.getDecorationFrames()
        if (frames != null) {
            this.decorSprite = sprites.create(frames[0], SpriteKind.item)
            this.decorSprite.z = this.getDecorationZ()
            tiles.placeOnTile(this.decorSprite, tiles.getTileLocation(this.col, this.row))
            this.onDecorationPlaced(this.decorSprite)
        }
    }

    remove() {
        tiles.setTileAt(tiles.getTileLocation(this.col, this.row), assets.tile`transparency16`)
        if (this.decorSprite != null) {
            this.onDecorationRemoved(this.decorSprite)
            this.decorSprite.destroy()
            this.decorSprite = null
        }
    }
}
class Conveyor extends Building {
    constructor(col: number, row: number, rotation: Direction) {
        super("Conveyor", "Conveyor", col, row, rotation, 0, 2)
    }

    getDecorationFrames(): Image[] { return ConveyorAnim.getFrames() }

    onDecorationPlaced(sprite: Sprite) { ConveyorAnim.register(sprite) }
    onDecorationRemoved(sprite: Sprite) { ConveyorAnim.unregister(sprite) }

    update() { }
}

namespace ConveyorAnim {
    let sprites: Sprite[] = []
    let frames: Image[] = []
    let currentFrame = 0

    export function getFrames(): Image[] {
        if (frames.length === 0) {
            for (let i = 0; i < 13; i++) {
                frames.push(tiles.getTileImage(tiles.getTileLocation(27, i)))
            }
        }
        return frames
    }

    export function register(s: Sprite) {
        sprites.push(s)
        s.setImage(getFrames()[currentFrame])
    }

    export function unregister(s: Sprite) {
        let idx = sprites.indexOf(s)
        if (idx >= 0) sprites.removeAt(idx)
    }

    export function tick() {
        if (frames.length === 0) return
        currentFrame = (currentFrame + 1) % frames.length
        for (let s of sprites) {
            s.setImage(frames[currentFrame])
        }
    }
}

game.onUpdateInterval(50, function () {
    ConveyorAnim.tick()
})

class Manufacturer extends Building {
    hasCoal: boolean
    hasIron: boolean

    constructor(col: number, row: number, rotation: Direction) {
        super("manufacturer", "manufacturer", col, row, rotation, 0, 0) // starts at col 0, row 0 in tilemap
        this.hasCoal = false
        this.hasIron = false
    }

    update() {
        if (this.hasCoal && this.hasIron) {
            this.hasCoal = false
            this.hasIron = false
        }
    }
}

class Extractor_Coal extends Building {

    constructor(col: number, row: number, rotation: Direction) {
        super("Extractor", "Extractor_Coal", col, row, rotation, 0, 1) // starts at col 0, row 0 in tilemap
    }

    update() {

    }
}

class Extractor_Iron extends Building {

    constructor(col: number, row: number, rotation: Direction) {
        super("Extractor", "Extractor_Iron", col, row, rotation, 0, 1) // starts at col 0, row 0 in tilemap
    }

    update() {

    }
}