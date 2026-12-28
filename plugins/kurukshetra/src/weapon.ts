import { GameEntity } from "./entity";
import { Physics } from "./physics";
import { Terrain } from "./terrain";
import { GamePointerEvent } from "./types";

export class Weapon extends GameEntity {
    #isDragging: boolean = false;
    isCollidable: boolean = true;
    #inFlight: boolean = false;
    #anchor: { x: number; y: number } | null = null;
    #currentStretch: number = 0; // Current stretch distance for dragging
    #currentAngle: number = 0; // Current angle for dragging
    #maxStretch: number = 100; // Maximum stretch distance for dragging
    #k: number = 4; // Spring constant for dragging (Newton per pixel)
    #muR: number = 0.1; // Coefficient of rolling friction for dragging
    mass: number = 1; // Mass of the weapon for physics calculations
    color: string = "red";
    radius: number = 20;

    update(deltaTime: number) {
        this.context.entities.forEach(entity => {
            let check = { overlap: -1, normal: { nx: 0, ny: -1 }, elasticity: 0.5 };
            if (entity instanceof Weapon && entity != this) check = this.collisionCheckWithOtherWeapon(entity);
            else if (entity instanceof Terrain) check = this.collisionCheckWithTerrain(entity);
            if (check.overlap >= 0) {
                const { vx1, vy1, vx2, vy2 } = Physics.resolveCollision(this, entity, check.normal, check.elasticity);
                this.vx = vx1;
                this.vy = vy1;
                entity.vx = vx2;
                entity.vy = vy2;
                this.x -= check.normal.nx * check.overlap;
                this.y -= check.normal.ny * check.overlap;
            }
        });
        
        if (this.#inFlight) {
            const { x, y, vx, vy } = Physics.getKinematics(this, { ax: this.context.wind, ay: this.context.gravity }, deltaTime);
            this.x = x;
            this.y = y;
            this.vx = vx;
            this.vy = vy;
        }
    }

    draw(ctx: CanvasRenderingContext2D, alpha: number) {
        const { x, y } = this.getRenderPosition(alpha);
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(x, y, this.radius, 0, 2 * Math.PI); // Draw as a circle with radius 20
        ctx.fill();
    }

    handlePointerDown?(event: GamePointerEvent) {
        const distance = Math.hypot(event.x - this.x, event.y - this.y);
        if (distance <= this.radius) {
            // Pointer is within the weapon's radius
            this.#isDragging = true;
            this.#anchor = { x: this.x, y: this.y };
            console.log("Started dragging weapon");
        }
    }
    handlePointerMove?(event: GamePointerEvent) {
        if (this.#isDragging && this.#anchor) {
            const dx = event.x - this.#anchor.x;
            const dy = event.y - this.#anchor.y;
            this.#currentStretch = Math.hypot(dx, dy);
            this.#currentAngle = Math.atan2(dy, dx);
            if (this.#currentStretch > this.#maxStretch) {
                this.x = this.#anchor.x + Math.cos(this.#currentAngle) * this.#maxStretch;
                this.y = this.#anchor.y + Math.sin(this.#currentAngle) * this.#maxStretch;
            } else {
                this.x = event.x;
                this.y = event.y;
            }
        }
    }
    handlePointerUp?(event: GamePointerEvent) {
        if (this.#isDragging) {
            this.#isDragging = false;
            this.#inFlight = true;
            this.#anchor = null;

            // Calculate initial velocity based on the stretch and spring constant
            const launchImpulse = this.#k * this.#currentStretch;
            const initialVelocity = launchImpulse / this.mass;
            this.vx = -1 * Math.cos(this.#currentAngle) * initialVelocity;
            this.vy = -1 * Math.sin(this.#currentAngle) * initialVelocity;
        }
    }

    collisionCheckWithOtherWeapon(other: Weapon) {
        const dx = other.x - this.x;
        const dy = other.y - this.y;
        const distance = Math.hypot(dx, dy);
        return {
            overlap: (this.radius + other.radius) - distance,
            normal: { nx: dx / distance, ny: dy / distance },
            elasticity: 0.5
        };
    }

    collisionCheckWithTerrain(terrain: Terrain) {
        return {
            overlap: this.radius + this.y - terrain.y,
            normal: { nx: 0, ny: 1 },
            elasticity: 0.5
        };
    }
}