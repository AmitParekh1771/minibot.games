import { StyleInjector } from "@minibot/core";
import { SpriteInjector } from "@minibot/core";
import { Header } from "./header";
import { Cards } from "./cards";
import { Footer } from "./footer";

StyleInjector.inject(`
    .shell {
        display: flex;
        flex-direction: column;
        min-height: 100vh;
    }
`);

SpriteInjector.inject("/assets/sprites/shell-sprites.svg");

const ShellTemplate = document.createElement("template");
ShellTemplate.innerHTML = `
    <div class="shell"></div>
`;

export class Shell {
    readonly elementRef: HTMLElement;

    constructor() {
        this.elementRef = document.importNode(ShellTemplate.content, true).firstElementChild as HTMLElement;
        this.elementRef.appendChild(Header.create().elementRef!);
        this.elementRef.appendChild(Cards.create().elementRef!);
        this.elementRef.appendChild(Footer.create().elementRef!);
    }

    static create(): Shell {
        return new Shell();
    }
}