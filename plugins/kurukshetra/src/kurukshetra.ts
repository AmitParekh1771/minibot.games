import { WORLD_HEIGHT, WORLD_WIDTH } from "./constants";
import { GameLoop } from "./loop";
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

const KurukshetraTemplate = document.createElement("template");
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

export class Kurukshetra {
    readonly elementRef: HTMLDivElement;
    readonly game: GameLoop;

    constructor() {
        this.elementRef = document.importNode(KurukshetraTemplate.content, true).firstElementChild as HTMLDivElement;
        const canvas = this.elementRef.querySelector('#kurukshetra__canvas') as HTMLCanvasElement;
        const fpsElement = this.elementRef.querySelector('#kurukshetra__fps') as HTMLSpanElement;

        // Start game loop
        this.game = new GameLoop(canvas);
        this.game.performance.subscribe(({ fps }) => {
            if (fps !== undefined) fpsElement.textContent = fps.toString();
        });
        this.game.start();
    }

    static create(): Kurukshetra {
        return new Kurukshetra();
    }

}