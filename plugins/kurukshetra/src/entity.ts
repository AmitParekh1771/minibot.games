import type { GameContext } from "./context";
import type { GamePointerEvent } from "./types";

export class GameEntity {
    x: number = 0;
    y: number = 0;
    prevX: number = 0;
    prevY: number = 0;
    vx: number = 0;
    vy: number = 0;
    mass: number = 1;
    isDestroyed: boolean = false;

    constructor(readonly context: GameContext) {}

    // Save position before physics step for smooth rendering
    saveState() {
        this.prevX = this.x;
        this.prevY = this.y;
    }

    // Override in subclasses for fixed-timestep logic
    update(dt: number) {}

    // Override in subclasses for interpolated rendering
    draw(ctx: CanvasRenderingContext2D, alpha: number) {}

    // Helper to get interpolated render coordinates
    getRenderPosition(alpha: number) {
        return {
            x: this.prevX + (this.x - this.prevX) * alpha,
            y: this.prevY + (this.y - this.prevY) * alpha
        };
    }

    onSpawn?() {}
    handlePointerDown?(event: GamePointerEvent) {}
    handlePointerMove?(event: GamePointerEvent) {}
    handlePointerUp?(event: GamePointerEvent) {}
}