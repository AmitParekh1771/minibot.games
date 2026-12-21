export class StyleInjector {
    static inject(css: string): HTMLStyleElement {
        const elementRef = document.createElement("style");
        document.head.appendChild(elementRef).appendChild(document.createTextNode(css));
        return elementRef;
    }
}