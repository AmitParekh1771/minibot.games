import { StyleInjector } from "@minibot/core";

StyleInjector.inject(`
    .header {
        display: flex;
        flex-direction: row;
        align-items: center;
        width: 100%;
        height: 48px;
        padding: var(--ds-space-100) var(--ds-space-200);
        background-color: var(--ds-background-neutral);
        box-sizing: border-box;
    }
    .header__logo {
        width: 24px;
        height: 24px;
        fill: currentColor;
    }
    .header__logo-label {
        font-size: var(--ds-font-size-200);
        font-weight: var(--ds-font-weight-bold);
    }
    .header__logo-container {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: var(--ds-space-100);
        text-decoration: none;
        color: inherit;
    }
`);

const HeaderTemplate = document.createElement("template");
HeaderTemplate.innerHTML = `
    <header class="header">
        <a href="/" class="header__logo-container">
            <svg aria-hidden="true" focusable="false" class="header__logo">
                <use href="#icon_gamepad"></use>
            </svg>
            <span class="header__logo-label">Minibot Games</span>
        </a>
    </header>
`;

export class Header {
    readonly elementRef: HTMLElement;

    constructor() {
        this.elementRef = document.importNode(HeaderTemplate.content, true).firstElementChild as HTMLElement;
    }

    static create(): Header {
        return new Header();
    }
}