import { WINDOW_HEIGHT, WINDOW_WIDTH, DPR } from "./constants";
import { GameLoop } from "./loop";

const KurukshetraTemplate = document.createElement("template");
KurukshetraTemplate.innerHTML = `
    <canvas id="kurukshetra" style="display: block;"></canvas>
`;

export class Kurukshetra {
    readonly elementRef: HTMLCanvasElement;
    readonly game: GameLoop;

    constructor() {
        this.elementRef = document.importNode(KurukshetraTemplate.content, true).firstElementChild as HTMLCanvasElement;
        
        // Resize canvas
        this.elementRef.width = WINDOW_WIDTH * DPR;
        this.elementRef.height = WINDOW_HEIGHT * DPR;
        this.elementRef.style.width = `${WINDOW_WIDTH}px`;
        this.elementRef.style.height = `${WINDOW_HEIGHT}px`;
        this.elementRef.getContext('2d')!.scale(DPR, DPR);

        // Start game loop
        this.game = new GameLoop(this.elementRef);
        this.game.start();
    }

    static create(): Kurukshetra {
        return new Kurukshetra();
    }

}