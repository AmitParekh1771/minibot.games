// plugins/shell/src/shell.ts
import { StyleInjector as StyleInjector4 } from "@minibot/core";
import { SpriteInjector } from "@minibot/core";

// plugins/shell/src/header.ts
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
var HeaderTemplate = document.createElement("template");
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
var Header = class _Header {
  elementRef;
  constructor() {
    this.elementRef = document.importNode(HeaderTemplate.content, true).firstElementChild;
  }
  static create() {
    return new _Header();
  }
};

// plugins/shell/src/cards.ts
import { StyleInjector as StyleInjector2 } from "@minibot/core";
StyleInjector2.inject(`
    .cards {
        flex: 1;
        margin: 0 auto;
        width: 100%;
        box-sizing: border-box;
        max-width: 1280px;
        padding: var(--ds-space-100);
        background-color: var(--ds-surface);
    }

    .cards__hero {
        background-color: var(--ds-surface-raised);
        padding: var(--ds-space-200);
        margin: var(--ds-space-200) 0;
        border-radius: var(--ds-radius-xlarge);
        display: flex;
        flex-direction: column;
        align-items: stretch;
        gap: var(--ds-space-200);
    }

    .cards__hero-content {
        display: flex;
        flex: 1;
        flex-direction: column;
        align-items: stretch;
        gap: var(--ds-space-200);
    }
    
    .cards__hero-title {
        margin: 0;
        font-size: var(--ds-font-size-700);
        font-weight: var(--ds-font-weight-bold);
    }
    
    .cards__hero-description {
        font-size: var(--ds-font-size-200);
        font-weight: var(--ds-font-weight-regular);
    }

    .cards__hero-actions {
        display: flex;
        gap: var(--ds-space-100);
    }
    
    .cards__hero-action {
        display: flex;
        align-items: center;
        gap: var(--ds-space-100);
        padding: var(--ds-space-150) var(--ds-space-200);
        border: none;
        border-radius: var(--ds-radius-pill);
        font-size: var(--ds-font-size-200);
        font-weight: var(--ds-font-weight-bold);
        background-color: var(--ds-background-brand-bold);
        color: var(--ds-text-inverse);
        cursor: pointer;
    }

    .cards__hero-action:hover {
        background-color: var(--ds-background-brand-bold-hovered);
    }

    .cards__hero-visual {
        flex: 1;
    }

    .cards__hero-img {
        max-width: 100%;
        height: auto;
        border-radius: var(--ds-radius-medium);
    }

    .cards__games {
        display: flex;
        flex-direction: column;
        gap: var(--ds-space-200);
    }

    .cards__games-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: var(--ds-space-200);
        padding: var(--ds-space-200) 0;
    }

    .cards__games-title {
        margin: 0;
        font-size: var(--ds-font-size-500);
        font-weight: var(--ds-font-weight-bold);
    }

    .cards__games-categories {
        display: flex;
        gap: var(--ds-space-100);
    }

    .cards__category-btn {
        padding: var(--ds-space-050) var(--ds-space-150);
        border: none;
        border-radius: var(--ds-radius-pill);
        font-size: var(--ds-font-size-100);
        font-weight: var(--ds-font-weight-regular);
        cursor: pointer;
    }

    .cards__category-btn:hover {
        background-color: var(--ds-background-brand-bold-hovered);
        color: var(--ds-text-inverse);
    }
    .cards__category-btn__active {
        background-color: var(--ds-background-brand-bold);
        color: var(--ds-text-inverse);
    }

    .cards__games-list {
        display: flex;
        flex-wrap: wrap;
        gap: var(--ds-space-200);
    }

    .cards__game-card {
        display: flex;
        flex-direction: column;
        gap: var(--ds-space-100);
        padding: var(--ds-space-200);
        border: 1px solid var(--ds-border-subtle);
        border-radius: var(--ds-radius-xlarge);
        cursor: pointer;
    }

    .cards__game-card-image img {
        width: 100%;
        height: auto;
        border-radius: var(--ds-radius-xlarge);
    }

    .cards__game-card-content {
        display: flex;
        align-items: center;
        gap: var(--ds-space-100);
    }

    .cards__game-card-title {
        margin: 0;
        font-size: var(--ds-font-size-200);
        font-weight: var(--ds-font-weight-bold);
    }

    @media only screen and (min-width: 768px) {
        .cards__hero {
            flex-direction: row-reverse;
            align-items: center;
        }
        .cards__hero-content {
            align-items: start;
        }
    }

    @media only screen and (min-width: 1024px) {
       
    }
`);
var CardsTemplate = document.createElement("template");
CardsTemplate.innerHTML = `
    <div class="cards">
        <div class="cards__hero">
            <div class="cards__hero-visual">
                <img class="cards__hero-img" src="https://lh3.googleusercontent.com/rd-aida/ALJJyrBknoiPwJ2Ez6PCescoZYDg82Avmm265nirhXynKlb7kzZZUn1Y44PLIQhbXjHsWJTaf5mNwFGspGvPPsrS7vw4_QasHjviCOJaCOmOLehD3bB6613G5kagEWeCunW-CU8q_VMhcSH-JKC-_O21B6izFIjG4i2mgmCEn2tqwmQ0xG6Nlv-xh2IQYs02DznH25XdbrqpuJPYnntZC2vDTfQXKe1siQPoyuPkdvdGrsGMlsLDcT1FE2HfHUmZUDZCeCtwn_rAH5YyYZuxg09QsUiCNS4ol3DjdpLgz3pLMoXIlD__SHFVrF7BJj_z2ckijYIQymz_B7E0c0jlAMlZjleUmtFtBEu7VFKJXL9_70_3zL2uJ10soJoLRGgR2f9l8T_toQmp0knkF5j1RQnFtTOvHL81VwsScjXusrNadNMTUUUpUhOEnGYTEAW0w7WzkTiBHgrsgg9OZrhiHMIhiowVKV5mX1eFUEacgmvA15AlEe4O9zf8ocWN0rPoJjvCefLtRbPs9YNu5RB7R0BfrRv5Z9TiIbXMwD2QnacaBL294WBPI_bhnHknxdDTyT0Q5V3p0jdKjzArVUS2-jrLhWNacJhfMdxdP6PIq3VX65-5PIOLopmiCZxRC3PAMf3CEpcAA3EJ9sgXwrqIfKXvcK6drDDsfGNkafKuySDJAkbpf5EfU25mwUZkBbZfwE8PWEQkGwhLn3SSySn07r3e9yp_MHZAlmkmb_jzlzGd0KY4H5FODTWvSic-m069l8eFW65UHg4Poaslx6YOWKLKZFaNOt9QpJvu36OhDvSGEGAKTkzHmXty-xu_EAs2yMBxrYuAvuYOb-C9LhxyM56XGLCsxkWGgs4QBItHIMDSYtp1jbOhx9bAjsI6J6oGu5F-XfeXjRWN6fe8ShyCz8p3T--0WEKpVzfQaPzSeGHtkvplmIe547OvCuduE-08DJEewjyNJ_IozDzJutvO64PKUiWlGLbmYK296SwhbfTDza7RkL6Kk8_VhRA3Lf3bN07H-oKGnYf8qDa0t_8F4lHTFr0FriZRuynKEFoFertJ90o79XMz0NxhtZfa4yLNBeR6M0CGMnQQC7sW1DUXFREkh5-nAOSFTgbxlst4Nd-Pc9iwjwsJI8gyLAStuoIhG8ux1T1MF0Ewyit_K2IPZmTIlJfODFac5tATv3jVkyG4v6qF_m84GBQ9OSHJ_sCSH5woPerZDWgOXRnhMrb-0jBIZtNexhwZImL2_pIdU6jIfthnb13ZEcJhcT_IHkj-FBhqC2Mjg0dZVr14tWlVBa3bwdbRYdRK9uAElh1GlAeSNpuWyouhGbmUUyEaFLcVsTmDX7imUAxa1Vzfrv7TkU--5qA2uhOb2pdi11W71WU6B5fsduig_mJWKKVXqoXQ1b4S6kDz-EftiQrV6dsBx1eBOqzX75YstGS6m8RFUppplgpgrNkzpqav5ZGPEZI9-oJd9FmnXE97a9hp_7ysvZDVrfrBOojOFzb0-kCVMR12xd93ollLRINYeufThiGoN_hdyHY=s512" alt="Hero Image" />
            </div>
            <div class="cards__hero-content">
                <h1 class="cards__hero-title">Hero Title</h1>
                <span class="cards__hero-description">Hero Description</span>
                <div class="cards__hero-actions">
                    <button class="cards__hero-action">
                        <svg aria-hidden="true" focusable="false" width="16" height="16" fill="currentColor"><use href="#icon_play"></use></svg>
                        <span>Play now</span>
                    </button>
                </div>
            </div>
        </div>
        <div class="cards__games">
            <div class="cards__games-header">
                <h2 class="cards__games-title">More to Play</h2>
                <div class="cards__games-categories">
                    <button type="button" class="cards__category-btn cards__category-btn__active ">All</button>
                    <button type="button" class="cards__category-btn">Racing</button>
                    <button type="button" class="cards__category-btn">Puzzle</button>
                </div>
            </div>
            <div data-cards-games-list class="cards__games-list"></div>
        </div>
    </div>
`;
var GameCardTemplate = document.createElement("template");
GameCardTemplate.innerHTML = `
    <div class="cards__game-card">
        <div class="cards__game-card-image">
            <img src="" alt="Game Image">
        </div>
        <div class="cards__game-card-content">
            <h3 data-cards-game-card-title class="cards__game-card-title">Game Title</h3>
        </div>
    </div>
`;
var Cards = class _Cards {
  elementRef;
  gamesListRef;
  constructor() {
    this.elementRef = document.importNode(CardsTemplate.content, true).firstElementChild;
    this.gamesListRef = this.elementRef.querySelector("[data-cards-games-list]");
    this.fetchGames().then((games) => {
      const fragment = document.createDocumentFragment();
      games.forEach((game) => {
        const gameCard = document.importNode(GameCardTemplate.content, true).firstElementChild;
        const titleRef = gameCard.querySelector("[data-cards-game-card-title]");
        titleRef.textContent = game.name;
        fragment.appendChild(gameCard);
      });
      this.gamesListRef.appendChild(fragment);
    });
  }
  static create() {
    return new _Cards();
  }
  async fetchGames() {
    const response = await fetch("/assets/metadata/games.json");
    const { data = [] } = await response.json();
    return data;
  }
};

// plugins/shell/src/footer.ts
import { StyleInjector as StyleInjector3 } from "@minibot/core";
StyleInjector3.inject(`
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
var FooterTemplate = document.createElement("template");
FooterTemplate.innerHTML = `
    <footer class="footer"></footer>
`;
var Footer = class _Footer {
  elementRef;
  constructor() {
    this.elementRef = document.importNode(FooterTemplate.content, true).firstElementChild;
  }
  static create() {
    return new _Footer();
  }
};

// plugins/shell/src/shell.ts
StyleInjector4.inject(`
    .shell {
        display: flex;
        flex-direction: column;
        min-height: 100vh;
    }
`);
SpriteInjector.inject("/assets/sprites/shell-sprites.svg");
var ShellTemplate = document.createElement("template");
ShellTemplate.innerHTML = `
    <div class="shell"></div>
`;
var Shell = class _Shell {
  elementRef;
  constructor() {
    this.elementRef = document.importNode(ShellTemplate.content, true).firstElementChild;
    this.elementRef.appendChild(Header.create().elementRef);
    this.elementRef.appendChild(Cards.create().elementRef);
    this.elementRef.appendChild(Footer.create().elementRef);
  }
  static create() {
    return new _Shell();
  }
};
export {
  Cards,
  Footer,
  Header,
  Shell
};
