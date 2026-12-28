import { GameContext } from "./context";
import { EventEmitter } from "./event-emitter";
import type { GamePerformance } from "./types";

/**
 * Simple game loop implementation with fixed timestep and interpolation for smooth rendering.
 */
export class GameLoop {
    #fixedDelta = 1 / 60;
    #accumulator = 0;
    #lastTime = 0;
    #context: GameContext;
    
    #perfInterval = 1 / 4;
    #perfAccumulator = 0;
    readonly performance = new EventEmitter<GamePerformance>();
    
    constructor(readonly canvas: HTMLCanvasElement) {
        this.#context = new GameContext(canvas);
    }

    private update(dt: number) {
        // 1. Snapshot positions and update all entities
        for (const entity of this.#context.entities) {
            entity.saveState();
            entity.update(dt);
        }

        // 2. Remove destroyed entities safely after the loop
        this.#context.entities = this.#context.entities.filter(e => !e.isDestroyed);
    }

    private draw(alpha: number) {
        const { ctx, width, height } = this.#context;
        ctx.clearRect(0, 0, width, height);

        for (const entity of this.#context.entities) {
            entity.draw(ctx, alpha);
        }
    }

    start() {
        this.#lastTime = performance.now();
        const tick = (now: number) => {
            const frameTime = Math.min((now - this.#lastTime) / 1000, 0.25);
            this.#lastTime = now;
            this.#accumulator += frameTime;
            this.#perfAccumulator += frameTime;
            
            if (this.#perfAccumulator >= this.#perfInterval) {
                this.performance.emit({ fps: Math.round(1 / frameTime) });
                this.#perfAccumulator = 0;
            }

            while (this.#accumulator >= this.#fixedDelta) {
                this.update(this.#fixedDelta);
                this.#accumulator -= this.#fixedDelta;
            }

            this.draw(this.#accumulator / this.#fixedDelta);
            requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    }
}