import type { EventBus } from "@openfront/shared/EventBus";
import { customElement, property } from "lit/decorators.js";
import { type StatsRow, StatsTable } from "../../components/StatsTable";
import { GoToPlayerEvent } from "../../TransformHandler";
import { SendCommitTroopsIntentEvent } from "../../Transport";
import type { UIState } from "../../UIState";
import { translateText } from "../../Utils";
import type { GameView, PlayerView } from "../../view";
import { commitTroopsIcon } from "../HotbarIcons";
import { type ColumnDef, columnValues } from "./lib/StatsColumns";

@customElement("vassal-stats")
export class VassalStats extends StatsTable {
  @property({ attribute: false }) eventBus: EventBus | null = null;
  @property({ attribute: false }) uiState: UIState | null = null;

  protected readonly tableKind = "vassal";

  protected buildRows(
    game: GameView,
    columns: readonly ColumnDef[],
  ): StatsRow[] {
    const me = game.myPlayer();
    if (me === null) return [];

    return me.vassalages().map((link) => {
      const other = link.other;
      const values = new Map(columnValues(other, game, columns));
      values.set(
        "garrison",
        link.isOtherVassal ? other.absorption() : me.absorption(),
      );
      return {
        key: other.id(),
        name: other.displayName(),
        values,
        onClick: () => {
          this.eventBus?.emit(new GoToPlayerEvent(other));
        },
        action: link.isOtherVassal
          ? {
              icon: commitTroopsIcon,
              title: translateText("vassal_panel.commit"),
              onClick: (event) => {
                event.stopPropagation();
                this.commit(me, other);
              },
            }
          : undefined,
      };
    });
  }

  private commit(me: PlayerView, recipient: PlayerView) {
    const troops = Math.floor((this.uiState?.attackRatio ?? 0) * me.troops());
    if (troops <= 0 || this.eventBus === null) return;
    this.eventBus.emit(new SendCommitTroopsIntentEvent(recipient, troops));
  }
}
