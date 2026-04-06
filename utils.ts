

namespace utils {
    export function mousePosToTile(mouseX: number, mouseY: number, player: Sprite): tiles.Location {
        let screenCenterX = screen.width / 2   // 80
        let screenCenterY = screen.height / 2  // 60

        let pixelOffsetX = mouseX - screenCenterX
        let pixelOffsetY = mouseY - screenCenterY

        let playerTileX = Math.floor(player.x / 16)
        let playerTileY = Math.floor(player.y / 16)

        let tileX = playerTileX + Math.round(pixelOffsetX / 16)
        let tileY = playerTileY + Math.round(pixelOffsetY / 16)

        return tiles.getTileLocation(tileX, tileY)
    }
}