  namespace PlacedBuildings {
      let registry: { [key: string]: Building } = {}

      export function register(b: Building) {
          registry[`${b.col},${b.row}`] = b
      }
      export function unregister(b: Building) {
          delete registry[`${b.col},${b.row}`]
      }
      export function get(col: number, row: number): Building {
          return registry[`${col},${row}`]
      }
  }