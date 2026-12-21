export class Physics {
    static getKinematics(
        entity: { x: number, y: number, vx: number, vy: number, mass: number },
        acceleration: { ax: number, ay: number },
        time: number
    ): { x: number, y: number, vx: number, vy: number } {
        const x = entity.x + entity.vx * time + 0.5 * acceleration.ax * time * time;
        const y = entity.y + entity.vy * time + 0.5 * acceleration.ay * time * time;
        const vx = entity.vx + acceleration.ax * time;
        const vy = entity.vy + acceleration.ay * time;
        return { x, y, vx, vy };
    }

    static resolveCollision(
        entity1: { x: number, y: number, vx: number, vy: number, mass: number },
        entity2: { x: number, y: number, vx: number, vy: number, mass: number },
        normal: { nx: number, ny: number },
        elasticity: number
    ): { vx1: number, vy1: number, vx2: number, vy2: number } {
        const rvx = entity2.vx - entity1.vx;
        const rvy = entity2.vy - entity1.vy;
        const rvDotN = rvx * normal.nx + rvy * normal.ny;
        if (rvDotN > 0) return { vx1: entity1.vx, vy1: entity1.vy, vx2: entity2.vx, vy2: entity2.vy }; // Objects are moving apart, no collision

        const invMass1 = entity1.mass === Infinity ? 0 : 1 / entity1.mass;
        const invMass2 = entity2.mass === Infinity ? 0 : 1 / entity2.mass;
        const invMassSum = invMass1 + invMass2;

        if (invMassSum === 0) return { vx1: entity1.vx, vy1: entity1.vy, vx2: entity2.vx, vy2: entity2.vy };

        const impulse = -(1 + elasticity) * rvDotN / invMassSum;
        const vx1 = invMass1 === 0 ? entity1.vx : entity1.vx - impulse * normal.nx / invMass1;
        const vy1 = invMass1 === 0 ? entity1.vy : entity1.vy - impulse * normal.ny / invMass1;
        const vx2 = invMass2 === 0 ? entity2.vx : entity2.vx + impulse * normal.nx / invMass2;
        const vy2 = invMass2 === 0 ? entity2.vy : entity2.vy + impulse * normal.ny / invMass2;
        return { vx1, vy1, vx2, vy2 };
    }
}