export interface Type<T> extends Function {
  new (...args: any[]): T;
}

export interface GamePointerEvent {
    x: number;
    y: number;
    pointerId: number;
    originalEvent: PointerEvent;
}

export interface GamePerformance {
    fps?: number;
    ping?: number;
}
