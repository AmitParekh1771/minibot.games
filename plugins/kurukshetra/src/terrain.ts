import { EPSILON } from "./constants";
import type { GameContext } from "./context";
import { GameEntity } from "./entity";
import type { GamePointerEvent } from "./types";

export class Terrain extends GameEntity {
    isCollidable: boolean = true;
    height: number = 50; // Default terrain height
    x: number = 0;
    y: number = this.context.height - this.height;
    mass: number = Infinity; // Terrain is immovable

    draw(ctx: CanvasRenderingContext2D, alpha: number) {
        ctx.fillStyle = "#654321"; // Brown color for terrain
        ctx.fillRect(this.x, this.y, this.context.width, this.height);
    }
}

export class DestructibleTerrain extends GameEntity {
    isCollidable: boolean = false; 
    mass: number = Infinity; // Terrain is immovable
    initialSurfaceY = new Array(this.context.width);
    // This mask is single source of truth for any update happen to terrain
    mask = new Uint8Array(this.context.width * this.context.height);
    color: string = "#654321"; // Darker brown color for destructible terrain
    imageData = this.context.ctx.createImageData(this.context.width, this.context.height);
    pixels32 = new Uint32Array(this.imageData.data.buffer);
    isSettlling: boolean = false;
    settleAccumulator = 0;
    settlingTime = 0;
    
    constructor(context: GameContext) {
        super(context);
        this.#initSurface();
    }

    update(deltaTime: number) {
        // Update logic for destructible terrain if needed
        for(let y = 0; y < this.context.height; ++y) {
            const offset = y * this.context.width;
            for(let x = 0; x < this.context.width; ++x) {
                const idx = offset + x;

                if (this.mask[idx] === 0) {
                    this.pixels32[idx] = 0x00000000;
                    continue;
                }

                // Deterministic grain (-6 to +6) so gradient looks like natural soil
                const noise = (((x * 374761393 + y * 668265263) ^ (x * y)) & 15) - 7;

                // Check if within 4px of open air directly above (for grass crust)
                let isGrass = false;
                for (let d = 1; d <= 4; d++) {
                    if (y - d < 0 || this.mask[(y - d) * this.context.width + x] === 0) {
                        isGrass = true;
                        break;
                    }
                }

                if (isGrass) {
                    this.pixels32[idx] = DestructibleTerrain.packRGBA(
                        Math.max(0, Math.min(255, 76 + noise)),
                        Math.max(0, Math.min(255, 148 + noise)),
                        Math.max(0, Math.min(255, 58 + noise))
                    );
                } else {
                    // Depth relative to the original surface contour at column `x`
                    const depth = Math.max(0, y - this.initialSurfaceY[x]);
                    const maxDepth = this.context.height - this.initialSurfaceY[x];
                    // Smooth ease-out curve so darkening feels rich and natural
                    const linearT = Math.min(1, depth / maxDepth);
                    const t = 1 - (1 - linearT) * (1 - linearT);

                    const r = Math.max(0, Math.min(255, Math.round(DestructibleTerrain.lerp(156, 43, t) + noise)));
                    const g = Math.max(0, Math.min(255, Math.round(DestructibleTerrain.lerp(102, 26, t) + noise)));
                    const b = Math.max(0, Math.min(255, Math.round(DestructibleTerrain.lerp(59, 16, t) + noise)));

                    this.pixels32[idx] = DestructibleTerrain.packRGBA(r, g, b);
                }
            }
        }

        if (this.isSettlling) {
            this.settleAccumulator += 1;
            this.settleMask();
        }
        if (this.settleAccumulator > this.settlingTime) {
            this.settleAccumulator = 0;
            this.settlingTime = 0;
            this.isSettlling = false;
        }
    }

    draw(ctx: CanvasRenderingContext2D, alpha: number) {
        ctx.putImageData(this.imageData, 0, 0);
    }

    handlePointerUp(ev: GamePointerEvent) {
        const { x, y } = ev;
        const radius = 100; // Example radius for carving
        this.carveMask(x, y, radius);
        this.isSettlling = true;
        this.settlingTime = radius * 2; // Example settling time, can be adjusted as needed
    }

    carveMask(x: number, y: number, radius: number) {
        const startX = Math.round(Math.max(0, x - radius));
        const endX = Math.round(Math.min(this.context.width - 1, x + radius));
        const startY = Math.round(Math.max(0, y - radius));
        const endY = Math.round(Math.min(this.context.height - 1, y + radius));

        for (let i = startX; i <= endX; ++i) {
            for (let j = startY; j <= endY; ++j) {
                const dx = i - x;
                const dy = j - y;
                if (dx * dx + dy * dy <= radius * radius) {
                    this.mask[i + j * this.context.width] = 0;
                }
            }
        }
    }

    settleMask() {
        for (let x = 0; x < this.context.width; ++x) {
            let write = this.context.height - 1;
            while (write >= 0 && this.mask[x + write * this.context.width] !== 0) --write;
            for (let y = write - 1; y >= 0; --y) this.mask[x + (y+1) * this.context.width] = this.mask[x + y * this.context.width];
        }
    }

    #initSurface() {
        const surfaceDef: { xmod: number, ymod: number }[] = [
            { xmod: -0.2, ymod: 0.1 },
            { xmod: 0, ymod: 0.1 },
            { xmod: 0.3, ymod: 0.1 },
            { xmod: 0.4, ymod: 0.25 },
            { xmod: 0.5, ymod: 0.4 },
            { xmod: 0.6, ymod: 0.25 },
            { xmod: 0.7, ymod: 0.1 },
            { xmod: 1, ymod: 0.1 },
            { xmod: 1.2, ymod: 0.1 }
        ];
        const surface = surfaceDef.map(def => ({ x: def.xmod * this.context.width, y: this.context.height * (1 - def.ymod) }));
        for (let x=0, s=1 ; x < this.context.width ; ++x) {
            while (s < surface.length - 2 && x > (surface[s].x + surface[s+1].x) * 0.5) ++s;
            const 
                p0 = { x: (surface[s-1].x + surface[s].x) * 0.5, y: (surface[s-1].y + surface[s].y) * 0.5 },
                p1 = surface[s],
                p2 = { x: (surface[s].x + surface[s+1].x) * 0.5, y: (surface[s].y + surface[s+1].y) * 0.5 };
            let surfaceY = p1.y;
            DestructibleTerrain.getYAtX(p0, p1, p2, x).forEach(y => surfaceY = y);
            this.initialSurfaceY[x] = Math.round(surfaceY);
            for (let y=0 ; y < this.context.height ; ++y) {
                this.mask[x + y * this.context.width] = (y >= surfaceY) ? 1 : 0;
            }
        }
    }

    static solveQuadraticInUnitInterval(a: number, b: number, c: number): number[] {
        const roots: number[] = [];

        // Case 1: Linear equation (a ≈ 0)
        if (Math.abs(a) < EPSILON) {
            if (Math.abs(b) >= EPSILON) roots.push(-c / b);
        } else {
            // Case 2: Quadratic equation
            const discriminant = b * b - 4 * a * c;

            // Allow tiny negative discriminants caused by floating-point inaccuracy near tangents
            if (discriminant >= -EPSILON) {
                const sqrtD = Math.sqrt(Math.max(0, discriminant));
                const t1 = (-b - sqrtD) / (2 * a);
                const t2 = (-b + sqrtD) / (2 * a);

                roots.push(t1);
                if (Math.abs(t2 - t1) > EPSILON) {
                    roots.push(t2);
                }
            }
        }

        // Filter and clamp roots within [0, 1] using EPSILON tolerance
        const validT: number[] = [];
        for (const t of roots) {
            if (t >= -EPSILON && t <= 1 + EPSILON) {
                validT.push(Math.min(1, Math.max(0, t)));
            }
        }

        return validT;
    }

    static evalQuadratic1D(p0: number, p1: number, p2: number, t: number): number {
        const mt = 1 - t;
        return mt * mt * p0 + 2 * mt * t * p1 + t * t * p2;
    }

    static getYAtX(p0: { x: number; y: number }, p1: { x: number; y: number }, p2: { x: number; y: number }, targetX: number): number[] {
        const ax = p0.x - 2 * p1.x + p2.x;
        const bx = 2 * (p1.x - p0.x);
        const cx = p0.x - targetX;

        const tValues = DestructibleTerrain.solveQuadraticInUnitInterval(ax, bx, cx);
        return tValues.map((t) => DestructibleTerrain.evalQuadratic1D(p0.y, p1.y, p2.y, t));
    }

    static packRGBA(r: number, g: number, b: number, a: number = 255) {
        return ((a << 24) | (b << 16) | (g << 8) | r) >>> 0;
    }

    static lerp(a: number, b: number, t: number): number {
        return a + (b - a) * t;
    }
}