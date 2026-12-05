import type { EventBus } from "@openfront/shared/EventBus";
import { html, LitElement, nothing } from "lit";
import { customElement, query, state } from "lit/decorators.js";
import "../../components/OfIcon";
import type { Controller } from "../../Controller";
import type { UIState } from "../../UIState";
import { translateText } from "../../Utils";
import type { GameView } from "../../view";
import { keepPressKeysFromGame } from "../HudKeys";
import { HUD_ICON_BUTTON } from "../HudModal";
import "./ColumnPicker";
import type { ColumnPicker } from "./ColumnPicker";
import "./VassalStats";
import type { VassalStats } from "./VassalStats";

// Look. Matches game-left-sidebar: hud-panel surface, icon bar, stats table.
const PANEL =
  "pointer-events-auto m-2 mb-0 flex max-h-[calc(100vh/var(--hud-zoom,1)-12rem)] flex-col overflow-y-auto p-1 hud-panel rounded-tr-lg text-white lg:mb-2 lg:rounded-lg";
const BAR = "flex flex-wrap items-center gap-1";
const BAR_BUTTON = `${HUD_ICON_BUTTON} aria-pressed:bg-aquarius/20 aria-pressed:text-white aria-pressed:inset-ring aria-pressed:inset-ring-aquarius/55`;
const MENU_BUTTON = `${HUD_ICON_BUTTON} aria-expanded:bg-white/15 aria-expanded:text-white`;
const BAR_ICON_SIZE = 20;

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
  @query("column-picker") private columnPicker?: ColumnPicker;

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
    if (!hasRows && this.open) this.open = false;
    if (this.open) this.stats?.refresh();
  }

  private toggle() {
    this.open = !this.open;
  }

  render() {
    if (!this.hasRows) return nothing;
    const title = translateText("vassal_panel.title");
    const columns = translateText("leaderboard.configure_columns");
    return html`
      <aside class=${PANEL}>
        <div class=${BAR}>
          <button
            type="button"
            class=${BAR_BUTTON}
            aria-pressed=${this.open ? "true" : "false"}
            aria-label=${title}
            title=${title}
            @mousedown=${(e: MouseEvent) => e.preventDefault()}
            @click=${(e: MouseEvent) => {
              if (e.detail > 0) (e.currentTarget as HTMLElement).blur();
              this.toggle();
            }}
            @keydown=${keepPressKeysFromGame}
            @keyup=${keepPressKeysFromGame}
          >
            <of-icon name="vassal" size=${BAR_ICON_SIZE}></of-icon>
          </button>
          ${
            this.open
              ? html`
                  <button
                    type="button"
                    class=${MENU_BUTTON}
                    data-column-menu-button
                    aria-haspopup="dialog"
                    aria-expanded="false"
                    aria-label=${columns}
                    title=${columns}
                    @mousedown=${(e: MouseEvent) => e.preventDefault()}
                    @click=${(e: MouseEvent) =>
                      this.columnPicker?.openFrom(
                        e.currentTarget as HTMLElement,
                      )}
                    @keydown=${keepPressKeysFromGame}
                    @keyup=${keepPressKeysFromGame}
                  >
                    <of-icon name="columns" size=${BAR_ICON_SIZE}></of-icon>
                  </button>
                `
              : nothing
          }
        </div>
        <div
          class="min-w-0 w-full"
          @columns-menu=${(
            e: CustomEvent<{ x: number; y: number; header: Element | null }>,
          ) =>
            this.columnPicker?.toggleAt(
              e.detail.x,
              e.detail.y,
              e.detail.header,
            )}
          @columns-changed=${() => this.stats?.refresh()}
        >
          <vassal-stats
            class=${this.open ? "block min-w-0" : "hidden"}
            .game=${this.game}
            .eventBus=${this.eventBus}
            .uiState=${this.uiState}
            .visible=${this.open}
          ></vassal-stats>
          <column-picker class="hidden" .tables=${["vassal"]}></column-picker>
        </div>
      </aside>
    `;
  }
}
