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

    getTileImgs(assetCol: number, assetRow: number): Image[] {
        let base = tiles.getTileImage(tiles.getTileLocation(assetCol, assetRow))
        let r90  = utils.rotateImage90CW(base)
        let r180 = utils.rotateImage90CW(r90)
        let r270 = utils.rotateImage90CW(r180)
        return [base, r270, r180, r90]  // [D, L, U, R]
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

    createAt(col: number, row: number, rotation: Direction): Building { return null }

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

    getDecorationFrames(): Image[] { return ConveyorAnim.getFramesForDir(this.rotation) }

    onDecorationPlaced(sprite: Sprite) { ConveyorAnim.register(sprite, this.rotation) }
    onDecorationRemoved(sprite: Sprite) { ConveyorAnim.unregister(sprite, this.rotation) }

    createAt(col: number, row: number, rotation: Direction): Building {
        return new Conveyor(col, row, rotation)
    }

    update() { }
}

namespace ConveyorAnim {
    // frameSets and spritesByDir indexed by Direction.numberDir [D=0, L=1, U=2, R=3]
    let frameSets: Image[][] = [[], [], [], []]
    let spritesByDir: Sprite[][] = [[], [], [], []]
    let currentFrame = 0

    function ensureFrames() {
        if (frameSets[0].length > 0) return
        let base: Image[] = []
        for (let i = 0; i < 13; i++) {
            base.push(tiles.getTileImage(tiles.getTileLocation(27, i)))
        }
        let r90:  Image[] = []
        let r180: Image[] = []
        let r270: Image[] = []
        for (let f of base) {
            let a = utils.rotateImage90CW(f)
            let b = utils.rotateImage90CW(a)
            let c = utils.rotateImage90CW(b)
            r90.push(a)
            r180.push(b)
            r270.push(c)
        }
        frameSets[0] = base  // D
        frameSets[1] = r270  // L
        frameSets[2] = r180  // U
        frameSets[3] = r90   // R
    }

    export function getFramesForDir(dir: Direction): Image[] {
        ensureFrames()
        return frameSets[dir.numberDir]
    }

    export function register(s: Sprite, dir: Direction) {
        ensureFrames()
        spritesByDir[dir.numberDir].push(s)
        s.setImage(frameSets[dir.numberDir][currentFrame])
    }

    export function unregister(s: Sprite, dir: Direction) {
        let list = spritesByDir[dir.numberDir]
        let idx = list.indexOf(s)
        if (idx >= 0) list.removeAt(idx)
    }

    export function tick() {
        if (frameSets[0].length === 0) return
        currentFrame = (currentFrame + 1) % frameSets[0].length
        for (let d = 0; d < 4; d++) {
            for (let s of spritesByDir[d]) {
                s.setImage(frameSets[d][currentFrame])
            }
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

    createAt(col: number, row: number, rotation: Direction): Building {
        return new Manufacturer(col, row, rotation)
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

    createAt(col: number, row: number, rotation: Direction): Building {
        return new Extractor_Coal(col, row, rotation)
    }

    update() { }
}

class Extractor_Iron extends Building {

    constructor(col: number, row: number, rotation: Direction) {
        super("Extractor", "Extractor_Iron", col, row, rotation, 0, 1) // starts at col 0, row 0 in tilemap
    }

    createAt(col: number, row: number, rotation: Direction): Building {
        return new Extractor_Iron(col, row, rotation)
    }

    update() { }
}