class UIComponent {
    name: string
    x: number
    y: number
    z: number
    image: Image
    isHovered: boolean
    clickHandler: Function
    hoverHandler: Function
    hoverExitHandler: Function
    visible: boolean

    constructor(name: string, x: number, y: number, z: number, image: Image) {
        this.name = name
        this.x = x
        this.y = y
        this.z = z
        this.image = image
        this.visible = true
        this.isHovered = false
    }

    onClick(callback: () => void) {
        this.clickHandler = callback
    }
    onHover(callback: () => void) {
        this.hoverHandler = callback
    }
    onHoverExit(callback: () => void) {
        this.hoverExitHandler = callback
    }

    containsPoint(px: number, py: number): boolean {
        return px >= this.x && px <= this.x + this.image.width
            && py >= this.y && py <= this.y + this.image.height
    }

    draw(target: Image) {
        if (!this.visible) return
        target.drawTransparentImage(this.image, this.x, this.y)
    }
}

class UIGroup {
    name: string
    components: UIComponent[]
    visible: boolean

    constructor(name: string) {
        this.name = name
        this.components = []
        this.visible = true
    }

    add(component: UIComponent) {
        this.components.push(component)
    }
    isVisible(): boolean {
        return this.visible
    } 
    setVisible(v: boolean) {
        this.visible = v
        for (let c of this.components) {
            c.visible = v
        }
    }
}

class UI {
    selectedBuilding: number
    selectedRotation: Direction
    selectableBuildings: Building[]
    groups: UIGroup[]
    player: Entity
    buildMode: boolean

    constructor(myPlayer: Entity, selectableBuildings: Building[]) {
        this.player = myPlayer
        this.selectedBuilding = 0
        this.selectedRotation = Direction.D
        this.selectableBuildings = selectableBuildings
        this.groups = this.buildInterfaceArray()
        scene.createRenderable(200, (target, camera) => {
            for (let c of this.flatComponents()) {
                c.draw(target)
            }
        })
        this.buildMode = false
    }

    toggleBuildMode() {
        let hud = this.getGroup('hud')
        hud.setVisible(!hud.visible)
    }

    buildModeRotate() {
        const dirs = [Direction.D, Direction.L, Direction.U, Direction.R]
        let idx = this.selectedRotation.numberDir + 1
        if (idx > 3) idx = 0
        this.selectedRotation = dirs[idx]
        let selected = this.selectableBuildings[this.selectedBuilding]
        let selectedTile = this.getComponent('selectedTile')
        selectedTile.image = selected.tile_imgs[this.selectedRotation.numberDir]
    }

    scrollBuilding(dir:number) {
        dir = dir / 100
        this.selectedBuilding += dir 
        if (this.selectedBuilding > this.selectableBuildings.length - 1) {
            this.selectedBuilding = 0
        }
        if (this.selectedBuilding < 0) {
            this.selectedBuilding = this.selectableBuildings.length - 1
        }
        let selected = this.selectableBuildings[this.selectedBuilding]
        let selectedTile = this.getComponent('selectedTile')
        selectedTile.image = selected.tile_imgs[this.selectedRotation.numberDir]
        let selectedInfo = this.getComponent('build_info')
        let tileDescText = image.create(120, 20)
        tileDescText.print(`${selected.d_name}: $${selected.cost}`.toUpperCase(), 2, 2, 13)
        selectedInfo.image = tileDescText
    }

    flatComponents(): UIComponent[] {
        let all: UIComponent[] = []
        for (let g of this.groups) {
            for (let c of g.components) {
                all.push(c)
            }
        }
        all.sort((a, b) => a.z - b.z)
        return all
    }

    checkTriggers(x: number, y: number, event: string) {
        for (let g of this.groups) {
            if (!g.visible) continue
            for (let c of g.components) {
                if (!c.visible) continue
                if (event == "click" && c.clickHandler && c.containsPoint(x, y)) {
                    c.clickHandler()
                }
                if (event == "move") {
                    let wasHovered = c.isHovered
                    c.isHovered = c.containsPoint(x, y)
                    if (!wasHovered && c.isHovered && c.hoverHandler) {
                        c.hoverHandler()
                    }
                    if (wasHovered && !c.isHovered && c.hoverExitHandler) {
                        c.hoverExitHandler()
                    }
                }
            }
        }
    }

    getComponent(name: string): UIComponent | null {
        for (let g of this.groups) {
            for (let c of g.components) {
                if (c.name == name) return c
            }
        }
        return null
    }

    getGroup(name: string): UIGroup | null {
        for (let g of this.groups) {
            if (g.name == name) return g
        }
        return null
    }

    buildInterfaceArray(): UIGroup[] {
        let hud = new UIGroup("hud")
        let panels = new UIComponent("panels", 0, 0, 100, assets.image`UI_Panels`)
        let question = new UIComponent("question", 160 - 18, 120 - 18, 102, assets.image`UI_Question`)

        let selected = this.selectableBuildings[this.selectedBuilding]
        let selectedTile = new UIComponent("selectedTile", 2, 102, 102, selected.tile_imgs[this.selectedRotation.numberDir])
        let tileDescText = image.create(120, 20)
        tileDescText.print(`${selected.d_name}: $${selected.cost}`.toUpperCase(), 2, 2, 13)
        let tileDesc = new UIComponent("build_info", 21, 105, 200, tileDescText)

        let infotext = image.create(100, 20)
        this.player.money = 10334
        infotext.print(`$${this.player.money}`, 2, 2, 11)
        let info = new UIComponent("player_info", 4, 2, 200, infotext)
        hud.add(panels)
        hud.add(question)
        hud.add(info)
        hud.add(selectedTile)
        hud.add(tileDesc)





        question.onHover(function () {
            question.image = assets.image`UI_Question_hover`
        })
        question.onHoverExit(function () {
            question.image = assets.image`UI_Question`
        })
        question.onClick(function () {
            game.showLongText(
                "====Brawn the Builder====\n \n" +
                "=     Build or Die.     = \n \n" +
                "Build Extractors on Coal and Iron",
                DialogLayout.Full
            )
        })

        return [hud]
    }

}
