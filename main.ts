namespace SpriteKind {
    export const item = SpriteKind.create()
    export const ui = SpriteKind.create()
}
scene.setBackgroundColor(7)
tiles.setCurrentTilemap(tilemap`level1`)


let myPlayer = new Entity(10, 'd', 5, 0)
let gameUI = new UI(myPlayer, [
    new Conveyor(52, 12, 'l'),
    new Manufacturer(51, 11, 'd'),
    new Extractor_Coal(51, 12, 'r')
])
// game.onUpdate(function () {
//     gameUI.update()
// })


myPlayer.sprite.z = 100
controller.down.onEvent(ControllerButtonEvent.Pressed, function () {
    myPlayer.turn('d')
})
controller.left.onEvent(ControllerButtonEvent.Pressed, function () {
    myPlayer.turn('l')
})
controller.up.onEvent(ControllerButtonEvent.Pressed, function () {
    myPlayer.turn('u')
})
controller.right.onEvent(ControllerButtonEvent.Pressed, function () {
    myPlayer.turn('r')
})
controller.B.onEvent(ControllerButtonEvent.Pressed, function () {
    gameUI.toggleBuildMode()
})
browserEvents.onWheel(function(dx: number, dy: number, dz: number) {
    if (gameUI.getGroup('hud').isVisible()) {
        gameUI.scrollBuilding(dy)
    }
})
browserEvents.onMouseMove(function(x: number, y: number) {
    gameUI.checkTriggers(x, y, "move")
})
browserEvents.MouseLeft.onEvent(browserEvents.MouseButtonEvent.Pressed, function (x, y) {
	gameUI.checkTriggers(x, y, "click")
})
browserEvents.MouseRight.onEvent(browserEvents.MouseButtonEvent.Pressed, function (x, y) {
	gameUI.buildModeRotate()
})
tiles.placeOnTile(myPlayer.sprite, tiles.getTileLocation(54, 14))
scene.cameraFollowSprite(myPlayer.sprite)
controller.moveSprite(myPlayer.sprite)
info.setScore(0)
let isWalking = false
let currentDir: Direction = "d"

game.onUpdate(function () {
    myPlayer.updateAnimation()
})

new Conveyor(52, 11, 'l').place()
new Conveyor(52, 12, 'l').place()
new Manufacturer(51, 11, 'd').place()
new Extractor_Coal(51, 12, 'r').place()

let conveyorImages:Image[] = []
for (let i = 0; i < 13; i++) { 
    console.log(27+i)
    conveyorImages.push(tiles.getTileImage(tiles.getTileLocation(27, i)))
}



let conveyortest2 = sprites.create(tiles.getTileImage(tiles.getTileLocation(27, 0)), SpriteKind.item)
animation.runImageAnimation(conveyortest2, conveyorImages, 50, true)
tiles.placeOnTile(conveyortest2, tiles.getTileLocation(53,14))
let conveyortest = sprites.create(tiles.getTileImage(tiles.getTileLocation(27, 0)), SpriteKind.item)
animation.runImageAnimation(conveyortest, conveyorImages, 50, true)
tiles.placeOnTile(conveyortest, tiles.getTileLocation(53,13))



