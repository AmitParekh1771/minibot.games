// plugins/kurukshetra/src/constants.ts
var WORLD_WIDTH = 1920;
var WORLD_HEIGHT = 1080;
var EPSILON = 1e-9;

// plugins/kurukshetra/src/entity.ts
var GameEntity = class {
  constructor(context) {
    this.context = context;
  }
  context;
  x = 0;
  y = 0;
  prevX = 0;
  prevY = 0;
  vx = 0;
  vy = 0;
  mass = 1;
  isDestroyed = false;
  // Save position before physics step for smooth rendering
  saveState() {
    this.prevX = this.x;
    this.prevY = this.y;
  }
  // Override in subclasses for fixed-timestep logic
  update(dt) {
  }
  // Override in subclasses for interpolated rendering
  draw(ctx, alpha) {
  }
  // Helper to get interpolated render coordinates
  getRenderPosition(alpha) {
    return {
      x: this.prevX + (this.x - this.prevX) * alpha,
      y: this.prevY + (this.y - this.prevY) * alpha
    };
  }
  onSpawn() {
  }
  handlePointerDown(event) {
  }
  handlePointerMove(event) {
  }
  handlePointerUp(event) {
  }
};

// plugins/kurukshetra/src/archer.ts
var Archer = class extends GameEntity {
  #isDragging = false;
  #image = new Image(4233, 4233);
  #spriteSize = { width: 282.2, height: 282.2 };
  #spriteIndex = 0;
  #bowAngle = Math.PI;
  // in radians
  onSpawn() {
    this.#image.src = "/assets/images/archery/sprite.png";
  }
  update(deltaTime) {
  }
  draw(ctx, alpha) {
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
  handlePointerDown(event) {
  }
  handlePointerMove(event) {
  }
  handlePointerUp(event) {
  }
};

// plugins/kurukshetra/src/terrain.ts
var Terrain = class extends GameEntity {
  isCollidable = true;
  height = 50;
  // Default terrain height
  x = 0;
  y = this.context.height - this.height;
  mass = Infinity;
  // Terrain is immovable
  draw(ctx, alpha) {
    ctx.fillStyle = "#654321";
    ctx.fillRect(this.x, this.y, this.context.width, this.height);
  }
};
var DestructibleTerrain = class _DestructibleTerrain extends GameEntity {
  isCollidable = false;
  mass = Infinity;
  // Terrain is immovable
  initialSurfaceY = new Array(this.context.width);
  // This mask is single source of truth for any update happen to terrain
  mask = new Uint8Array(this.context.width * this.context.height);
  color = "#654321";
  // Darker brown color for destructible terrain
  imageData = this.context.ctx.createImageData(this.context.width, this.context.height);
  pixels32 = new Uint32Array(this.imageData.data.buffer);
  isSettlling = false;
  settleAccumulator = 0;
  settlingTime = 0;
  constructor(context) {
    super(context);
    this.#initSurface();
  }
  update(deltaTime) {
    for (let y = 0; y < this.context.height; ++y) {
      const offset = y * this.context.width;
      for (let x = 0; x < this.context.width; ++x) {
        const idx = offset + x;
        if (this.mask[idx] === 0) {
          this.pixels32[idx] = 0;
          continue;
        }
        const noise = ((x * 374761393 + y * 668265263 ^ x * y) & 15) - 7;
        let isGrass = false;
        for (let d = 1; d <= 4; d++) {
          if (y - d < 0 || this.mask[(y - d) * this.context.width + x] === 0) {
            isGrass = true;
            break;
          }
        }
        if (isGrass) {
          this.pixels32[idx] = _DestructibleTerrain.packRGBA(
            Math.max(0, Math.min(255, 76 + noise)),
            Math.max(0, Math.min(255, 148 + noise)),
            Math.max(0, Math.min(255, 58 + noise))
          );
        } else {
          const depth = Math.max(0, y - this.initialSurfaceY[x]);
          const maxDepth = this.context.height - this.initialSurfaceY[x];
          const linearT = Math.min(1, depth / maxDepth);
          const t = 1 - (1 - linearT) * (1 - linearT);
          const r = Math.max(0, Math.min(255, Math.round(_DestructibleTerrain.lerp(156, 43, t) + noise)));
          const g = Math.max(0, Math.min(255, Math.round(_DestructibleTerrain.lerp(102, 26, t) + noise)));
          const b = Math.max(0, Math.min(255, Math.round(_DestructibleTerrain.lerp(59, 16, t) + noise)));
          this.pixels32[idx] = _DestructibleTerrain.packRGBA(r, g, b);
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
  draw(ctx, alpha) {
    ctx.putImageData(this.imageData, 0, 0);
  }
  handlePointerUp(ev) {
    const { x, y } = ev;
    const radius = 100;
    this.carveMask(x, y, radius);
    this.isSettlling = true;
    this.settlingTime = radius * 2;
  }
  carveMask(x, y, radius) {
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
      for (let y = write - 1; y >= 0; --y) this.mask[x + (y + 1) * this.context.width] = this.mask[x + y * this.context.width];
    }
  }
  #initSurface() {
    const surfaceDef = [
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
    const surface = surfaceDef.map((def) => ({ x: def.xmod * this.context.width, y: this.context.height * (1 - def.ymod) }));
    for (let x = 0, s = 1; x < this.context.width; ++x) {
      while (s < surface.length - 2 && x > (surface[s].x + surface[s + 1].x) * 0.5) ++s;
      const p0 = { x: (surface[s - 1].x + surface[s].x) * 0.5, y: (surface[s - 1].y + surface[s].y) * 0.5 }, p1 = surface[s], p2 = { x: (surface[s].x + surface[s + 1].x) * 0.5, y: (surface[s].y + surface[s + 1].y) * 0.5 };
      let surfaceY = p1.y;
      _DestructibleTerrain.getYAtX(p0, p1, p2, x).forEach((y) => surfaceY = y);
      this.initialSurfaceY[x] = Math.round(surfaceY);
      for (let y = 0; y < this.context.height; ++y) {
        this.mask[x + y * this.context.width] = y >= surfaceY ? 1 : 0;
      }
    }
  }
  static solveQuadraticInUnitInterval(a, b, c) {
    const roots = [];
    if (Math.abs(a) < EPSILON) {
      if (Math.abs(b) >= EPSILON) roots.push(-c / b);
    } else {
      const discriminant = b * b - 4 * a * c;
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
    const validT = [];
    for (const t of roots) {
      if (t >= -EPSILON && t <= 1 + EPSILON) {
        validT.push(Math.min(1, Math.max(0, t)));
      }
    }
    return validT;
  }
  static evalQuadratic1D(p0, p1, p2, t) {
    const mt = 1 - t;
    return mt * mt * p0 + 2 * mt * t * p1 + t * t * p2;
  }
  static getYAtX(p0, p1, p2, targetX) {
    const ax = p0.x - 2 * p1.x + p2.x;
    const bx = 2 * (p1.x - p0.x);
    const cx = p0.x - targetX;
    const tValues = _DestructibleTerrain.solveQuadraticInUnitInterval(ax, bx, cx);
    return tValues.map((t) => _DestructibleTerrain.evalQuadratic1D(p0.y, p1.y, p2.y, t));
  }
  static packRGBA(r, g, b, a = 255) {
    return (a << 24 | b << 16 | g << 8 | r) >>> 0;
  }
  static lerp(a, b, t) {
    return a + (b - a) * t;
  }
};

// plugins/kurukshetra/src/physics.ts
var Physics = class {
  static getKinematics(entity, acceleration, time) {
    const x = entity.x + entity.vx * time + 0.5 * acceleration.ax * time * time;
    const y = entity.y + entity.vy * time + 0.5 * acceleration.ay * time * time;
    const vx = entity.vx + acceleration.ax * time;
    const vy = entity.vy + acceleration.ay * time;
    return { x, y, vx, vy };
  }
  static resolveCollision(entity1, entity2, normal, elasticity) {
    const rvx = entity2.vx - entity1.vx;
    const rvy = entity2.vy - entity1.vy;
    const rvDotN = rvx * normal.nx + rvy * normal.ny;
    if (rvDotN > 0) return { vx1: entity1.vx, vy1: entity1.vy, vx2: entity2.vx, vy2: entity2.vy };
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
};

// plugins/kurukshetra/src/weapon.ts
var Weapon = class _Weapon extends GameEntity {
  #isDragging = false;
  isCollidable = true;
  #inFlight = false;
  #anchor = null;
  #currentStretch = 0;
  // Current stretch distance for dragging
  #currentAngle = 0;
  // Current angle for dragging
  #maxStretch = 100;
  // Maximum stretch distance for dragging
  #k = 4;
  // Spring constant for dragging (Newton per pixel)
  #muR = 0.1;
  // Coefficient of rolling friction for dragging
  mass = 1;
  // Mass of the weapon for physics calculations
  color = "red";
  radius = 20;
  update(deltaTime) {
    this.context.entities.forEach((entity) => {
      let check = { overlap: -1, normal: { nx: 0, ny: -1 }, elasticity: 0.5 };
      if (entity instanceof _Weapon && entity != this) check = this.collisionCheckWithOtherWeapon(entity);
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
  draw(ctx, alpha) {
    const { x, y } = this.getRenderPosition(alpha);
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(x, y, this.radius, 0, 2 * Math.PI);
    ctx.fill();
  }
  handlePointerDown(event) {
    const distance = Math.hypot(event.x - this.x, event.y - this.y);
    if (distance <= this.radius) {
      this.#isDragging = true;
      this.#anchor = { x: this.x, y: this.y };
      console.log("Started dragging weapon");
    }
  }
  handlePointerMove(event) {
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
  handlePointerUp(event) {
    if (this.#isDragging) {
      this.#isDragging = false;
      this.#inFlight = true;
      this.#anchor = null;
      const launchImpulse = this.#k * this.#currentStretch;
      const initialVelocity = launchImpulse / this.mass;
      this.vx = -1 * Math.cos(this.#currentAngle) * initialVelocity;
      this.vy = -1 * Math.sin(this.#currentAngle) * initialVelocity;
    }
  }
  collisionCheckWithOtherWeapon(other) {
    const dx = other.x - this.x;
    const dy = other.y - this.y;
    const distance = Math.hypot(dx, dy);
    return {
      overlap: this.radius + other.radius - distance,
      normal: { nx: dx / distance, ny: dy / distance },
      elasticity: 0.5
    };
  }
  collisionCheckWithTerrain(terrain) {
    return {
      overlap: this.radius + this.y - terrain.y,
      normal: { nx: 0, ny: 1 },
      elasticity: 0.5
    };
  }
};

// plugins/kurukshetra/src/context.ts
var GameContext = class {
  // Wind acceleration (pixels per second squared) in the game world
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.width = WORLD_WIDTH;
    this.height = WORLD_HEIGHT;
    this.entities = [];
    window.addEventListener("pointerdown", this.handlePointerDown.bind(this));
    window.addEventListener("pointermove", this.handlePointerMove.bind(this));
    window.addEventListener("pointerup", this.handlePointerUp.bind(this));
    this.spawn(DestructibleTerrain);
    this.spawn(Archer, { x: 100, y: this.height - 250 });
    this.spawn(Weapon, { x: this.width - 100, y: this.height - 250, color: "blue" });
  }
  canvas;
  ctx;
  width;
  height;
  entities;
  ppm = 10;
  // Pixels per meter for the game world
  gravity = 9.8 * this.ppm;
  // Gravity acceleration (pixels per second squared) in the game world
  wind = 0 * this.ppm;
  spawn(entityType, bindings) {
    const entity = new entityType(this);
    Object.assign(entity, bindings);
    this.entities.push(entity);
    entity.onSpawn?.();
    return entity;
  }
  handlePointerDown(event) {
    const gamePointerEvent = this.#getGamePointerEvent(event);
    this.entities.forEach((entity) => entity.handlePointerDown?.(gamePointerEvent));
  }
  handlePointerMove(event) {
    const gamePointerEvent = this.#getGamePointerEvent(event);
    this.entities.forEach((entity) => entity.handlePointerMove?.(gamePointerEvent));
  }
  handlePointerUp(event) {
    const gamePointerEvent = this.#getGamePointerEvent(event);
    this.entities.forEach((entity) => entity.handlePointerUp?.(gamePointerEvent));
  }
  #getGamePointerEvent(event) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (this.width / rect.width),
      y: (event.clientY - rect.top) * (this.height / rect.height),
      pointerId: event.pointerId,
      originalEvent: event
    };
  }
};

// plugins/kurukshetra/src/event-emitter.ts
var EventEmitter = class {
  #subscribers = [];
  subscribe(callback) {
    this.#subscribers.push(callback);
    return {
      unsubscribe: () => {
        this.#subscribers = this.#subscribers.filter((cb) => cb !== callback);
      }
    };
  }
  emit(event) {
    for (const callback of this.#subscribers) {
      callback(event);
    }
  }
};

// plugins/kurukshetra/src/loop.ts
var GameLoop = class {
  constructor(canvas) {
    this.canvas = canvas;
    this.#context = new GameContext(canvas);
  }
  canvas;
  #fixedDelta = 1 / 60;
  #accumulator = 0;
  #lastTime = 0;
  #context;
  #perfInterval = 1 / 4;
  #perfAccumulator = 0;
  performance = new EventEmitter();
  update(dt) {
    for (const entity of this.#context.entities) {
      entity.saveState();
      entity.update(dt);
    }
    this.#context.entities = this.#context.entities.filter((e) => !e.isDestroyed);
  }
  draw(alpha) {
    const { ctx, width, height } = this.#context;
    ctx.clearRect(0, 0, width, height);
    for (const entity of this.#context.entities) {
      entity.draw(ctx, alpha);
    }
  }
  start() {
    this.#lastTime = performance.now();
    const tick = (now) => {
      const frameTime = Math.min((now - this.#lastTime) / 1e3, 0.25);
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
};

// plugins/kurukshetra/src/kurukshetra.ts
import { StyleInjector } from "@minibot/core";
StyleInjector.inject(`
    .kurukshetra {
        display: flex;
        justify-content: center;
        align-items: center;
        width: 100dvw;
        height: 100dvh;
    }
    .kurukshetra__world {
        display: flex;
        justify-content: center;
        align-items: center;
        position: relative;
        overflow: hidden;
        max-width: 100%;
        max-height: 100%;
        aspect-ratio: 16 / 9;
    }
    .kurukshetra__background {
        position: absolute;
        object-fit: cover;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        z-index: -1;
    }
    #kurukshetra__canvas {
        display: block;
        max-width: 100%;
        max-height: 100%;
        aspect-ratio: 16 / 9;
    }
    .kurukshetra__perf {
        position: absolute;
        bottom: 0;
        left: 0;
        background: rgba(0, 0, 0, 0.5);
        color: white;
        padding: 2px 12px;
        border-radius: 5px;
        font-family: monospace;
        font-size: 10px;
    }
`);
var KurukshetraTemplate = document.createElement("template");
KurukshetraTemplate.innerHTML = `
    <div class="kurukshetra">
        <div class="kurukshetra__world">
            <img class="kurukshetra__background" src="/assets/images/nature/nature_5/origbig.png" alt="Background">
            <canvas id="kurukshetra__canvas" width="${WORLD_WIDTH}" height="${WORLD_HEIGHT}"></canvas>
        </div>
        <div class="kurukshetra__perf">
            <p>fps: <span id="kurukshetra__fps">0</span></p>
        </div>
    </div>
`;
var Kurukshetra = class _Kurukshetra {
  elementRef;
  game;
  constructor() {
    this.elementRef = document.importNode(KurukshetraTemplate.content, true).firstElementChild;
    const canvas = this.elementRef.querySelector("#kurukshetra__canvas");
    const fpsElement = this.elementRef.querySelector("#kurukshetra__fps");
    this.game = new GameLoop(canvas);
    this.game.performance.subscribe(({ fps }) => {
      if (fps !== void 0) fpsElement.textContent = fps.toString();
    });
    this.game.start();
  }
  static create() {
    return new _Kurukshetra();
  }
};
export {
  Kurukshetra
};
