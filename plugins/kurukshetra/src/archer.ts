import { GameEntity } from "./entity";
import { Physics } from "./physics";
import { DestructibleTerrain } from "./terrain";
import { GamePointerEvent } from "./types";

export class Archer extends GameEntity {
    #isDragging: boolean = false;
    #image = new Image(4233, 4233);
    #spriteSize = { width: 282.2, height: 282.2 };
    #spriteIndex: number = 0;
    #bowAngle: number = Math.PI;    // in radians

    onSpawn() {
        this.#image.src = "/assets/images/archery/sprite.png";
    }

    update(deltaTime: number) {}

    draw(ctx: CanvasRenderingContext2D, alpha: number) {
        const { x, y } = this.getRenderPosition(alpha);
        ctx.save();
        const anchor = { x: x + this.#spriteSize.width, y: y + this.#spriteSize.height * 0.5 };
        ctx.translate(anchor.x, anchor.y);
        ctx.rotate(this.#bowAngle);
        ctx.drawImage(this.#image, 0, 0, this.#spriteSize.width, this.#spriteSize.height, 0, 0, this.#spriteSize.width, this.#spriteSize.height);
        ctx.strokeRect(0, 0, this.#spriteSize.width, this.#spriteSize.height);
        ctx.restore();
        ctx.fillStyle = "rgba(255, 0, 0, 0.5)";
    }

    handlePointerDown?(event: GamePointerEvent) {}
    handlePointerMove?(event: GamePointerEvent) {}
    handlePointerUp?(event: GamePointerEvent) {}

}