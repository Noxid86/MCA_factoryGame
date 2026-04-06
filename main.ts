namespace SpriteKind {
    export const item = SpriteKind.create()
    export const ui = SpriteKind.create()
}
scene.setBackgroundColor(7)
tiles.setCurrentTilemap(tilemap`level1`)


let myPlayer = new Entity(10, Direction.D, 5, 0)
let gameUI = new UI(myPlayer, [
    new Conveyor(52, 12, Direction.L),
    new Manufacturer(51, 11, Direction.D),
    new Extractor_Coal(51, 12, Direction.R)
])
// game.onUpdate(function () {
//     gameUI.update()
// })


myPlayer.sprite.z = 100
controller.down.onEvent(ControllerButtonEvent.Pressed, function () {
    myPlayer.turn(Direction.D)
})
controller.left.onEvent(ControllerButtonEvent.Pressed, function () {
    myPlayer.turn(Direction.L)
})
controller.up.onEvent(ControllerButtonEvent.Pressed, function () {
    myPlayer.turn(Direction.U)
})
controller.right.onEvent(ControllerButtonEvent.Pressed, function () {
    myPlayer.turn(Direction.R)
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
    let loc = utils.mousePosToTile(x, y, myPlayer.sprite)
    new Conveyor(loc.col, loc.row, gameUI.selectedRotation).place()

})
browserEvents.MouseRight.onEvent(browserEvents.MouseButtonEvent.Pressed, function (x, y) {
	gameUI.buildModeRotate()
})
tiles.placeOnTile(myPlayer.sprite, tiles.getTileLocation(54, 14))
scene.cameraFollowSprite(myPlayer.sprite)
controller.moveSprite(myPlayer.sprite)
info.setScore(0)
let isWalking = false
let currentDir: Direction = Direction.D

game.onUpdate(function () {
    myPlayer.updateAnimation()
})

new Conveyor(52, 11, Direction.L).place()
new Conveyor(52, 12, Direction.L).place()
new Manufacturer(51, 11, Direction.D).place()
new Extractor_Coal(51, 12, Direction.R).place()

new Conveyor(53, 13, Direction.D).place()
new Conveyor(53, 14, Direction.D).place()



