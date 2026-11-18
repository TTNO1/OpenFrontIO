import { assetUrl } from "@openfront/shared/AssetUrls";
import type { EventBus } from "@openfront/shared/EventBus";
import { html, LitElement, nothing } from "lit";
import { customElement, query, state } from "lit/decorators.js";
import type { Controller } from "../../Controller";
import type { UIState } from "../../UIState";
import { translateText } from "../../Utils";
import type { GameView } from "../../view";
import "./VassalStats";
import type { VassalStats } from "./VassalStats";

const vassalIcon = assetUrl("images/BecomeVassalIconWhite.svg");

/**
 * Bottom-left collapse control for the vassal list. The list itself is the
 * leaderboard table (`vassal-stats`).
 */
@customElement("vassal-panel")
export class VassalPanel extends LitElement implements Controller {
  public game: GameView | null = null;
  public eventBus: EventBus | null = null;
  public uiState: UIState | null = null;

  @state() private open = false;
  @state() private hasRows = false;
  @query("vassal-stats") private stats?: VassalStats;

  createRenderRoot() {
    return this;
  }

  getTickIntervalMs() {
    return 500;
  }

  tick() {
    const me = this.game?.myPlayer() ?? null;
    const hasRows =
      me !== null &&
      me.isAlive() &&
      this.game !== null &&
      !this.game.inSpawnPhase() &&
      me.vassalages().length > 0;
    if (hasRows !== this.hasRows) this.hasRows = hasRows;
    if (this.open) this.stats?.refresh();
  }

  private toggle() {
    this.open = !this.open;
  }

  render() {
    if (!this.hasRows) return nothing;
    return html`
      <aside
        class="pointer-events-auto m-2 mb-0 flex max-h-[calc(100vh-12rem)] flex-col overflow-y-auto bg-gray-800/92 p-2 text-white shadow-xs backdrop-blur-sm rounded-tr-lg lg:mb-2 lg:rounded-lg"
      >
        <div
          class="cursor-pointer p-0.5 bg-gray-700/50 hover:bg-gray-600 border rounded-md border-slate-500 transition-colors w-fit"
          @click=${this.toggle}
          role="button"
          tabindex="0"
          aria-expanded=${this.open}
          @keydown=${(event: KeyboardEvent) => {
            if (
              event.key === "Enter" ||
              event.key === " " ||
              event.code === "Space"
            ) {
              event.preventDefault();
              this.toggle();
            }
          }}
        >
          <img
            src=${vassalIcon}
            alt=${translateText("vassal_panel.title")}
            width="20"
            height="20"
          />
        </div>
        <vassal-stats
          class=${this.open ? "block min-w-0" : "hidden"}
          .game=${this.game}
          .eventBus=${this.eventBus}
          .uiState=${this.uiState}
          .visible=${this.open}
        ></vassal-stats>
      </aside>
    `;
  }
}
