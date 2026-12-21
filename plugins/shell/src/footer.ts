import { StyleInjector } from "@minibot/core";

StyleInjector.inject(`
    .footer {
        display: flex;
        flex-direction: row;
        align-items: center;
        box-sizing: border-box;
        width: 100%;
        height: 48px;
        padding: var(--ds-space-100) var(--ds-space-200);
    }
`);

const FooterTemplate = document.createElement("template");
FooterTemplate.innerHTML = `
    <footer class="footer"></footer>
`;

export class Footer {
    readonly elementRef: HTMLElement;

    constructor() {
        this.elementRef = document.importNode(FooterTemplate.content, true).firstElementChild as HTMLElement;
    }

    static create(): Footer {
        return new Footer();
    }
}