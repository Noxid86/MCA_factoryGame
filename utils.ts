

namespace utils {
    export function rotateImage90CW(src: Image): Image {
        let n = src.width
        let dst = image.create(n, n)
        for (let y = 0; y < n; y++) {
            for (let x = 0; x < n; x++) {
                dst.setPixel(n - 1 - y, x, src.getPixel(x, y))
            }
        }
        return dst
    }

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