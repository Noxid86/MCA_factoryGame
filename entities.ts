class Entity {
    health: number
    money: number
    rotation: Direction
    assetCol: number
    assetRow: number
    standing_images: Image[]
    walk_frames: Image[][]
    sprite: Sprite
    isWalking: Boolean

    constructor(health: number, rotation: Direction, assetCol: number, assetRow: number) {
        this.health = health
        this.money = 0
        this.rotation = rotation
        this.assetCol = assetCol
        this.assetRow = assetRow
        this.isWalking = false

        // load all images at construction time
        this.standing_images = [
            tiles.getTileImage(tiles.getTileLocation(assetCol, assetRow)),     // d
            tiles.getTileImage(tiles.getTileLocation(assetCol + 1, assetRow)), // l
            tiles.getTileImage(tiles.getTileLocation(assetCol + 2, assetRow)), // u
            tiles.getTileImage(tiles.getTileLocation(assetCol + 3, assetRow))  // r
        ]
        this.walk_frames = [
            [   // d
                tiles.getTileImage(tiles.getTileLocation(assetCol, assetRow + 1)),
                tiles.getTileImage(tiles.getTileLocation(assetCol, assetRow + 2))
            ],
            [   // l
                tiles.getTileImage(tiles.getTileLocation(assetCol + 1, assetRow + 1)),
                tiles.getTileImage(tiles.getTileLocation(assetCol + 1, assetRow + 2))
            ],
            [   // u
                tiles.getTileImage(tiles.getTileLocation(assetCol + 2, assetRow + 1)),
                tiles.getTileImage(tiles.getTileLocation(assetCol + 2, assetRow + 2))
            ],
            [   // r
                tiles.getTileImage(tiles.getTileLocation(assetCol + 3, assetRow + 1)),
                tiles.getTileImage(tiles.getTileLocation(assetCol + 3, assetRow + 2))
            ]
        ]

        this.sprite = sprites.create(this.getStandingImage(), SpriteKind.Player)
    }

    updateAnimation() {
        let moving = Math.abs(this.sprite.vx) > 0 || Math.abs(this.sprite.vy) > 0
        let newDir: Direction = this.rotation

        if (Math.abs(this.sprite.vy) > Math.abs(this.sprite.vx)) {
            newDir = this.sprite.vy > 0 ? "d" : "u"
        } else if (Math.abs(this.sprite.vx) > 0) {
            newDir = this.sprite.vx > 0 ? "r" : "l"
        }

        if (newDir != this.rotation) {
            this.isWalking = false  // force animation restart on direction change
            this.turn(newDir)
        }

        if (moving && !this.isWalking) {
            this.isWalking = true
            this.walk()
        } else if (!moving && this.isWalking) {
            this.isWalking = false
            animation.stopAnimation(animation.AnimationTypes.ImageAnimation, this.sprite)
            this.sprite.setImage(this.getStandingImage())
        }
    }

    getStandingImage(): Image {
        let rotIndex = ["d", "l", "u", "r"].indexOf(this.rotation)
        return this.standing_images[rotIndex]
    }

    getWalkFrames(): Image[] {
        let rotIndex = ["d", "l", "u", "r"].indexOf(this.rotation)
        return this.walk_frames[rotIndex]
    }

    walk(){
        let rotIndex = ["d", "l", "u", "r"].indexOf(this.rotation)
        animation.runImageAnimation(this.sprite, this.walk_frames[rotIndex], 300, true)
    }

    turn(dir: Direction) {
        this.rotation = dir
        this.sprite.setImage(this.getStandingImage())
    }
}