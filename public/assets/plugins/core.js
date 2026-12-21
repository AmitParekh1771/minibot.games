// plugins/core/src/style-injector.ts
var StyleInjector = class {
  static inject(css) {
    const elementRef = document.createElement("style");
    document.head.appendChild(elementRef).appendChild(document.createTextNode(css));
    return elementRef;
  }
};

// plugins/core/src/sprite-injector.ts
var SpriteInjector = class {
  static async inject(url) {
    return fetch(url).then((response) => response.text()).then((data) => {
      const container = document.createElement("div");
      container.style.display = "none";
      container.innerHTML = data;
      document.body.appendChild(container);
      return container;
    });
  }
};
export {
  SpriteInjector,
  StyleInjector
};
