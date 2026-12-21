// plugins/kurukshetra/src/constants.ts
var WINDOW_WIDTH = window.innerWidth;
var WINDOW_HEIGHT = window.innerHeight;
var DPR = window.devicePixelRatio || 1;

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

// plugins/kurukshetra/src/entities.ts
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
  handlePointerDown(event) {
  }
  handlePointerMove(event) {
  }
  handlePointerUp(event) {
  }
};
var Background = class extends GameEntity {
  draw(ctx, alpha) {
    const gradient = ctx.createLinearGradient(0, 0, 0, this.context.height);
    gradient.addColorStop(0, "#1e5799");
    gradient.addColorStop(0.5, "#2989d8");
    gradient.addColorStop(1, "#a1dbff");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, this.context.width, this.context.height);
  }
};
var Terrain = class extends GameEntity {
  isCollidable = true;
  height = 50;
  // Default terrain height
  mass = Infinity;
  // Terrain is immovable
  draw(ctx, alpha) {
    ctx.fillStyle = "#654321";
    ctx.fillRect(this.x, this.y, this.context.width, this.height);
  }
};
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
  radius = 10;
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
    const distance = Math.hypot(event.clientX - this.x, event.clientY - this.y);
    if (distance <= this.radius) {
      this.#isDragging = true;
      this.#anchor = { x: this.x, y: this.y };
      console.log("Started dragging weapon");
    }
  }
  handlePointerMove(event) {
    if (this.#isDragging && this.#anchor) {
      const dx = event.clientX - this.#anchor.x;
      const dy = event.clientY - this.#anchor.y;
      this.#currentStretch = Math.hypot(dx, dy);
      this.#currentAngle = Math.atan2(dy, dx);
      if (this.#currentStretch > this.#maxStretch) {
        this.x = this.#anchor.x + Math.cos(this.#currentAngle) * this.#maxStretch;
        this.y = this.#anchor.y + Math.sin(this.#currentAngle) * this.#maxStretch;
      } else {
        this.x = event.clientX;
        this.y = event.clientY;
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
    this.width = Math.floor(canvas.width / DPR);
    this.height = Math.floor(canvas.height / DPR);
    this.entities = [];
    window.addEventListener("pointerdown", this.handlePointerDown.bind(this));
    window.addEventListener("pointermove", this.handlePointerMove.bind(this));
    window.addEventListener("pointerup", this.handlePointerUp.bind(this));
    this.spawn(Background);
    this.spawn(Terrain, { y: this.height - 50 });
    this.spawn(Weapon, { x: 100, y: this.height - 50 - 100, color: "red" });
    this.spawn(Weapon, { x: this.width - 100, y: this.height - 50 - 100, color: "blue" });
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
    return entity;
  }
  handlePointerDown(event) {
    this.entities.forEach((entity) => entity.handlePointerDown?.(event));
  }
  handlePointerMove(event) {
    this.entities.forEach((entity) => entity.handlePointerMove?.(event));
  }
  handlePointerUp(event) {
    this.entities.forEach((entity) => entity.handlePointerUp?.(event));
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
      let frameTime = Math.min((now - this.#lastTime) / 1e3, 0.25);
      this.#lastTime = now;
      this.#accumulator += frameTime;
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
var KurukshetraTemplate = document.createElement("template");
KurukshetraTemplate.innerHTML = `
    <canvas id="kurukshetra" style="display: block;"></canvas>
`;
var Kurukshetra = class _Kurukshetra {
  elementRef;
  game;
  constructor() {
    this.elementRef = document.importNode(KurukshetraTemplate.content, true).firstElementChild;
    this.elementRef.width = WINDOW_WIDTH * DPR;
    this.elementRef.height = WINDOW_HEIGHT * DPR;
    this.elementRef.style.width = `${WINDOW_WIDTH}px`;
    this.elementRef.style.height = `${WINDOW_HEIGHT}px`;
    this.elementRef.getContext("2d").scale(DPR, DPR);
    this.game = new GameLoop(this.elementRef);
    this.game.start();
  }
  static create() {
    return new _Kurukshetra();
  }
};
export {
  Kurukshetra
};
