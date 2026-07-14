declare module "d3-force-3d" {
  interface PositioningForce<T> {
    (alpha: number): void
    strength(s: number | ((d: T, i: number, data: T[]) => number)): PositioningForce<T>
    x?(x: number | ((d: T, i: number, data: T[]) => number)): PositioningForce<T>
  }

  export function forceX<T>(x?: number | ((d: T, i: number, data: T[]) => number)): PositioningForce<T>
  export function forceY<T>(y?: number | ((d: T, i: number, data: T[]) => number)): PositioningForce<T>
  export function forceZ<T>(z?: number | ((d: T, i: number, data: T[]) => number)): PositioningForce<T>
}
