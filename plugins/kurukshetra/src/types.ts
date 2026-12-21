export interface Type<T> extends Function {
  new (...args: any[]): T;
}

export interface ICoordinates {
    x: number;
    y: number;
}

export interface IAttributes {
    vx?: number;
    vy?: number;
    mass?: number;
    radius?: number;
    color?: string;
    height?: number;
    width?: number;
    linearGradient?: {
        x0: number;
        y0: number;
        x1: number;
        y1: number;
    };
    colorStops?: { offset: number; color: string }[];
}

export interface IElement {
    attributes: IAttributes;
    coordinates: ICoordinates;
}