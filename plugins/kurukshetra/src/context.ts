import { Archer } from "./archer";
import { WORLD_HEIGHT, WORLD_WIDTH } from "./constants";
import type { GameEntity } from "./entity";
import { DestructibleTerrain } from "./terrain";
import type { GamePointerEvent, Type } from "./types";
import { Weapon } from "./weapon";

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
        this.width = WORLD_WIDTH;
        this.height = WORLD_HEIGHT;
        this.entities = [];

        window.addEventListener('pointerdown', this.handlePointerDown.bind(this));
        window.addEventListener('pointermove', this.handlePointerMove.bind(this));
        window.addEventListener('pointerup', this.handlePointerUp.bind(this));

        this.spawn(DestructibleTerrain);
        this.spawn(Archer, { x: 100, y: this.height - 250 });
        this.spawn(Weapon, { x: this.width - 100, y: this.height - 250, color: "blue" });
    }

    spawn(entityType: Type<GameEntity>, bindings?: Record<string, any>): GameEntity {
        const entity = new entityType(this);
        Object.assign(entity, bindings);
        this.entities.push(entity);
        entity.onSpawn?.();
        return entity;
    }

    handlePointerDown(event: PointerEvent) {
        const gamePointerEvent = this.#getGamePointerEvent(event);
        this.entities.forEach(entity => entity.handlePointerDown?.(gamePointerEvent));
    }

    handlePointerMove(event: PointerEvent) {
        const gamePointerEvent = this.#getGamePointerEvent(event);
        this.entities.forEach(entity => entity.handlePointerMove?.(gamePointerEvent));
    }

    handlePointerUp(event: PointerEvent) {
        const gamePointerEvent = this.#getGamePointerEvent(event);
        this.entities.forEach(entity => entity.handlePointerUp?.(gamePointerEvent));
    }

    #getGamePointerEvent(event: PointerEvent): GamePointerEvent {
        const rect = this.canvas.getBoundingClientRect();
        return {
            x: (event.clientX - rect.left) * (this.width / rect.width),
            y: (event.clientY - rect.top) * (this.height / rect.height),
            pointerId: event.pointerId,
            originalEvent: event
        };
    }
}