import { DPR } from "./constants";
import { Background, GameEntity, Terrain, Weapon } from "./entities";
import { Type } from "./types";

/**
 * Represents the game context, managing the canvas, rendering context, and game entities.
 * Game level events and state are managed through this context.
 * Initial state, event handling, entitiy creation/updation/deletion
 */
export class GameContext {
    readonly ctx: CanvasRenderingContext2D;
    readonly width: number;
    readonly height: number;
    entities: GameEntity[];

    ppm: number = 10; // Pixels per meter for the game world
    gravity: number = 9.8 * this.ppm; // Gravity acceleration (pixels per second squared) in the game world
    wind: number = 0 * this.ppm; // Wind acceleration (pixels per second squared) in the game world

    constructor(readonly canvas: HTMLCanvasElement) {
        this.ctx = canvas.getContext('2d')!;
        this.width = Math.floor(canvas.width / DPR);
        this.height = Math.floor(canvas.height / DPR);
        this.entities = [];

        window.addEventListener('pointerdown', this.handlePointerDown.bind(this));
        window.addEventListener('pointermove', this.handlePointerMove.bind(this));
        window.addEventListener('pointerup', this.handlePointerUp.bind(this));

        this.spawn(Background);
        this.spawn(Terrain, { y: this.height - 50 });
        this.spawn(Weapon, { x: 100, y: this.height - 50 - 100, color: "red" });
        this.spawn(Weapon, { x: this.width - 100, y: this.height - 50 - 100, color: "blue" });
    }

    spawn(entityType: Type<GameEntity>, bindings?: Record<string, any>): GameEntity {
        const entity = new entityType(this);
        Object.assign(entity, bindings);
        this.entities.push(entity);
        return entity;
    }

    handlePointerDown(event: PointerEvent) {
        this.entities.forEach(entity => entity.handlePointerDown?.(event));
    }

    handlePointerMove(event: PointerEvent) {
        this.entities.forEach(entity => entity.handlePointerMove?.(event));
    }

    handlePointerUp(event: PointerEvent) {
        this.entities.forEach(entity => entity.handlePointerUp?.(event));
    }
}