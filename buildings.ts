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
    }

    getTileImgs(assetCol: number, assetRow: number) {
        return [
            tiles.getTileImage(tiles.getTileLocation(assetCol, assetRow)),
            tiles.getTileImage(tiles.getTileLocation(assetCol + 1, assetRow)),
            tiles.getTileImage(tiles.getTileLocation(assetCol + 2, assetRow)),
            tiles.getTileImage(tiles.getTileLocation(assetCol + 3, assetRow))
        ]
    }

    update() {
        // override in subclasses
    }

    place() {
        tiles.setTileAt(tiles.getTileLocation(this.col, this.row), this.tile_imgs[this.rotIndex])
    }

    remove() {
        tiles.setTileAt(tiles.getTileLocation(this.col, this.row), assets.tile`transparency16`)
    }
}
class Conveyor extends Building {
    animationImages: Image[]

    constructor(col: number, row: number, rotation: Direction) {
        super("Conveyor", "Conveyor", col, row, rotation, 0, 2) // starts at col 0, row 0 in tilemap
        this.animationImages = [
            tiles.getTileImage(tiles.getTileLocation(27, 0)),
            tiles.getTileImage(tiles.getTileLocation(27, 1)),
            tiles.getTileImage(tiles.getTileLocation(27, 2))
        ]
    }

    animate() {

    }

    update() {

    }
}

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