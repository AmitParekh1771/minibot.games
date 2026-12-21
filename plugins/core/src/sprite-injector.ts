export class SpriteInjector {
    static async inject(url: string): Promise<HTMLDivElement> {
        return fetch(url)
            .then(response => response.text())
            .then(data => {
                const container = document.createElement("div");
                container.style.display = "none";
                container.innerHTML = data;
                document.body.appendChild(container);
                return container;
            });
    }
}