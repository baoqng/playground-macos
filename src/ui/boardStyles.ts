// bloom-deps:

export function createBoardStyles(): string {
  return `
    /* =============================================
       CHESSBOARD BASE STYLES
       ============================================= */

    .chess-app {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      background-color: #1a1a2e;
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      color: #e0e0e0;
      padding: 16px;
      box-sizing: border-box;
    }

    .chess-app__title {
      font-size: 2rem;
      font-weight: 700;
      margin-bottom: 16px;
      color: #f0d9b5;
      text-align: center;
    }

    .chess-app__layout {
      display: flex;
      flex-direction: row;
      align-items: flex-start;
      justify-content: center;
      gap: 24px;
      width: 100%;
      max-width: 1200px;
    }

    /* =============================================
       BOARD CONTAINER
       ============================================= */

    .chess-board-container {
      display: flex;
      flex-direction: column;
      align-items: center;
    }

    .chess-board-wrapper {
      display: flex;
      flex-direction: row;
      align-items: center;
    }

    /* =============================================
       BOARD GRID — 8x8 LAYOUT
       ============================================= */

    .chess-board {
      display: grid;
      grid-template-columns: repeat(8, 1fr);
      grid-template-rows: repeat(8, 1fr);
      width: 480px;
      height: 480px;
      border: 3px solid #8b6914;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.6);
    }

    /* =============================================
       RANK AND FILE LABELS
       ============================================= */

    .chess-board__ranks {
      display: flex;
      flex-direction: column;
      justify-content: space-around;
      height: 480px;
      margin-right: 4px;
    }

    .chess-board__files {
      display: flex;
      flex-direction: row;
      justify-content: space-around;
      width: 480px;
      margin-top: 4px;
    }

    .chess-board__label {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 20px;
      height: 60px;
      font-size: 0.75rem;
      font-weight: 600;
      color: #b0b0b0;
    }

    .chess-board__file-label {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 60px;
      height: 20px;
      font-size: 0.75rem;
      font-weight: 600;
      color: #b0b0b0;
    }

    /* =============================================
       SQUARES — ALTERNATING LIGHT/DARK COLORS
       ============================================= */

    .chess-square {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 60px;
      height: 60px;
      cursor: pointer;
      position: relative;
      transition: background-color 0.1s ease;
      box-sizing: border-box;
    }

    .chess-square--light {
      background-color: #f0d9b5;
    }

    .chess-square--dark {
      background-color: #b58863;
    }

    .chess-square:hover {
      filter: brightness(1.1);
    }

    /* =============================================
       HIGHLIGHT STYLES
       ============================================= */

    .chess-square--selected {
      background-color: #f6f669 !important;
      box-shadow: inset 0 0 0 3px #c8c800;
    }

    .chess-square--valid-move {
      cursor: pointer;
    }

    .chess-square--valid-move::after {
      content: '';
      position: absolute;
      width: 30%;
      height: 30%;
      border-radius: 50%;
      background-color: rgba(0, 0, 0, 0.25);
      pointer-events: none;
      z-index: 1;
    }

    .chess-square--valid-capture {
      cursor: pointer;
    }

    .chess-square--valid-capture::before {
      content: '';
      position: absolute;
      inset: 0;
      border-radius: 50%;
      border: 6px solid rgba(0, 0, 0, 0.25);
      pointer-events: none;
      z-index: 1;
      box-sizing: border-box;
    }

    .chess-square--check {
      background-color: #e74c3c !important;
      box-shadow: inset 0 0 0 3px #c0392b;
    }

    .chess-square--last-move-from {
      background-color: #cdd16f !important;
    }

    .chess-square--last-move-to {
      background-color: #cdd16f !important;
    }

    .chess-square--light.chess-square--last-move-from {
      background-color: #cdd16f !important;
    }

    .chess-square--dark.chess-square--last-move-from {
      background-color: #aaa23a !important;
    }

    .chess-square--light.chess-square--last-move-to {
      background-color: #cdd16f !important;
    }

    .chess-square--dark.chess-square--last-move-to {
      background-color: #aaa23a !important;
    }

    /* =============================================
       PIECE STYLES — ALL PIECE TYPES
       ============================================= */

    .chess-piece {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      height: 100%;
      font-size: 2.5rem;
      line-height: 1;
      cursor: pointer;
      user-select: none;
      position: relative;
      z-index: 2;
      transition: transform 0.1s ease;
    }

    .chess-piece:hover {
      transform: scale(1.1);
    }

    .chess-piece--white {
      color: #ffffff;
      text-shadow:
        0 0 2px #000000,
        0 1px 3px rgba(0, 0, 0, 0.8),
        -1px -1px 0 #333333,
        1px -1px 0 #333333,
        -1px 1px 0 #333333,
        1px 1px 0 #333333;
      filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.6));
    }

    .chess-piece--black {
      color: #1a1a1a;
      text-shadow:
        0 0 2px #888888,
        0 1px 3px rgba(0, 0, 0, 0.5);
      filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.4));
    }

    .chess-piece--pawn {
      font-size: 2.2rem;
    }

    .chess-piece--knight {
      font-size: 2.4rem;
    }

    .chess-piece--bishop {
      font-size: 2.4rem;
    }

    .chess-piece--rook {
      font-size: 2.3rem;
    }

    .chess-piece--queen {
      font-size: 2.6rem;
    }

    .chess-piece--king {
      font-size: 2.6rem;
    }

    .chess-piece--dragging {
      opacity: 0.5;
      transform: scale(0.9);
    }

    /* =============================================
       SIDE PANEL STYLES
       ============================================= */

    .chess-sidebar {
      display: flex;
      flex-direction: column;
      gap: 16px;
      min-width: 200px;
      max-width: 250px;
    }

    .chess-sidebar--left {
      align-items: flex-end;
    }

    .chess-sidebar--right {
      align-items: flex-start;
    }

    /* =============================================
       GAME STATUS PANEL
       ============================================= */

    .chess-status {
      background-color: #16213e;
      border: 1px solid #8b6914;
      border-radius: 8px;
      padding: 16px;
      text-align: center;
      width: 100%;
      box-sizing: border-box;
    }

    .chess-status__turn {
      font-size: 1rem;
      font-weight: 600;
      margin-bottom: 8px;
      color: #f0d9b5;
    }

    .chess-status__message {
      font-size: 0.875rem;
      color: #e74c3c;
      font-weight: 700;
      min-height: 1.25rem;
    }

    .chess-status__message--check {
      color: #e74c3c;
    }

    .chess-status__message--checkmate {
      color: #c0392b;
      font-size: 1rem;
    }

    .chess-status__message--stalemate {
      color: #f39c12;
    }

    .chess-status__message--draw {
      color: #f39c12;
    }

    .chess-status__indicator {
      display: inline-block;
      width: 12px;
      height: 12px;
      border-radius: 50%;
      margin-right: 8px;
      vertical-align: middle;
    }

    .chess-status__indicator--white {
      background-color: #ffffff;
      border: 1px solid #888888;
    }

    .chess-status__indicator--black {
      background-color: #1a1a1a;
      border: 1px solid #888888;
    }

    /* =============================================
       CAPTURED PIECES PANEL
       ============================================= */

    .chess-captured {
      background-color: #16213e;
      border: 1px solid #8b6914;
      border-radius: 8px;
      padding: 12px;
      width: 100%;
      box-sizing: border-box;
    }

    .chess-captured__title {
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #b0b0b0;
      margin-bottom: 8px;
    }

    .chess-captured__pieces {
      display: flex;
      flex-wrap: wrap;
      gap: 2px;
      min-height: 32px;
    }

    .chess-captured__piece {
      font-size: 1.2rem;
      line-height: 1;
      user-select: none;
    }

    .chess-captured__piece--white {
      color: #ffffff;
      text-shadow:
        -1px -1px 0 #333333,
        1px -1px 0 #333333,
        -1px 1px 0 #333333,
        1px 1px 0 #333333;
    }

    .chess-captured__piece--black {
      color: #1a1a1a;
      text-shadow: 0 0 2px #888888;
    }

    /* =============================================
       MOVE HISTORY PANEL
       ============================================= */

    .chess-history {
      background-color: #16213e;
      border: 1px solid #8b6914;
      border-radius: 8px;
      padding: 12px;
      width: 100%;
      box-sizing: border-box;
    }

    .chess-history__title {
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #b0b0b0;
      margin-bottom: 8px;
    }

    .chess-history__list {
      list-style: none;
      padding: 0;
      margin: 0;
      max-height: 200px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .chess-history__list::-webkit-scrollbar {
      width: 4px;
    }

    .chess-history__list::-webkit-scrollbar-track {
      background: #0f3460;
    }

    .chess-history__list::-webkit-scrollbar-thumb {
      background: #8b6914;
      border-radius: 2px;
    }

    .chess-history__item {
      display: flex;
      flex-direction: row;
      gap: 8px;
      font-size: 0.8rem;
      padding: 2px 4px;
      border-radius: 3px;
    }

    .chess-history__item:nth-child(even) {
      background-color: rgba(255, 255, 255, 0.04);
    }

    .chess-history__move-number {
      color: #888888;
      min-width: 20px;
    }

    .chess-history__move-white {
      color: #f0d9b5;
      flex: 1;
    }

    .chess-history__move-black {
      color: #b58863;
      flex: 1;
    }

    /* =============================================
       PROMOTION DIALOG
       ============================================= */

    .chess-promotion-overlay {
      position: fixed;
      inset: 0;
      background-color: rgba(0, 0, 0, 0.75);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }

    .chess-promotion-dialog {
      background-color: #16213e;
      border: 2px solid #8b6914;
      border-radius: 12px;
      padding: 24px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
      box-shadow: 0 16px 48px rgba(0, 0, 0, 0.8);
    }

    .chess-promotion-dialog__title {
      font-size: 1.1rem;
      font-weight: 700;
      color: #f0d9b5;
    }

    .chess-promotion-dialog__options {
      display: flex;
      flex-direction: row;
      gap: 8px;
    }

    .chess-promotion-dialog__option {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 64px;
      height: 64px;
      font-size: 2.8rem;
      background-color: #0f3460;
      border: 2px solid #8b6914;
      border-radius: 8px;
      cursor: pointer;
      transition: background-color 0.15s ease, transform 0.1s ease;
      user-select: none;
    }

    .chess-promotion-dialog__option:hover {
      background-color: #1a4a7a;
      transform: scale(1.05);
    }

    .chess-promotion-dialog__option--white {
      color: #ffffff;
      text-shadow:
        -1px -1px 0 #333333,
        1px -1px 0 #333333,
        -1px 1px 0 #333333,
        1px 1px 0 #333333;
    }

    .chess-promotion-dialog__option--black {
      color: #1a1a1a;
      text-shadow: 0 0 2px #888888;
    }

    /* =============================================
       RESTART BUTTON
       ============================================= */

    .chess-restart-btn {
      background-color: #8b6914;
      color: #ffffff;
      border: none;
      border-radius: 8px;
      padding: 10px 20px;
      font-size: 0.9rem;
      font-weight: 600;
      cursor: pointer;
      transition: background-color 0.15s ease, transform 0.1s ease;
      width: 100%;
      box-sizing: border-box;
    }

    .chess-restart-btn:hover {
      background-color: #a07820;
      transform: translateY(-1px);
    }

    .chess-restart-btn:active {
      background-color: #6b5010;
      transform: translateY(0);
    }

    /* =============================================
       PLAYER PANELS
       ============================================= */

    .chess-player {
      background-color: #16213e;
      border: 1px solid #8b6914;
      border-radius: 8px;
      padding: 10px 14px;
      display: flex;
      align-items: center;
      gap: 10px;
      width: 100%;
      box-sizing: border-box;
    }

    .chess-player--active {
      border-color: #f0d9b5;
      box-shadow: 0 0 8px rgba(240, 217, 181, 0.4);
    }

    .chess-player__color-swatch {
      width: 20px;
      height: 20px;
      border-radius: 50%;
      flex-shrink: 0;
    }

    .chess-player__color-swatch--white {
      background-color: #ffffff;
      border: 1px solid #888888;
    }

    .chess-player__color-swatch--black {
      background-color: #1a1a1a;
      border: 1px solid #888888;
    }

    .chess-player__name {
      font-size: 0.9rem;
      font-weight: 600;
      color: #e0e0e0;
      flex: 1;
    }

    .chess-player__active-label {
      font-size: 0.7rem;
      color: #f0d9b5;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    /* =============================================
       COORDINATE LABELS ON BOARD
       ============================================= */

    .chess-square__coordinate {
      position: absolute;
      font-size: 0.6rem;
      font-weight: 700;
      line-height: 1;
      pointer-events: none;
      z-index: 3;
    }

    .chess-square__coordinate--rank {
      top: 2px;
      left: 3px;
    }

    .chess-square__coordinate--file {
      bottom: 2px;
      right: 3px;
    }

    .chess-square--light .chess-square__coordinate {
      color: #b58863;
    }

    .chess-square--dark .chess-square__coordinate {
      color: #f0d9b5;
    }

    /* =============================================
       RESPONSIVE BREAKPOINTS
       ============================================= */

    /* Tablet: max-width 900px */
    @media (max-width: 900px) {
      .chess-app__layout {
        flex-direction: column;
        align-items: center;
        gap: 16px;
      }

      .chess-sidebar {
        flex-direction: row;
        max-width: 480px;
        width: 100%;
        min-width: unset;
      }

      .chess-sidebar--left {
        align-items: flex-start;
      }

      .chess-sidebar--right {
        align-items: flex-start;
      }

      .chess-history {
        flex: 1;
      }

      .chess-captured {
        flex: 1;
      }
    }

    /* Mobile: max-width 600px */
    @media (max-width: 600px) {
      .chess-app {
        padding: 8px;
      }

      .chess-app__title {
        font-size: 1.4rem;
        margin-bottom: 8px;
      }

      .chess-board {
        width: 320px;
        height: 320px;
      }

      .chess-square {
        width: 40px;
        height: 40px;
      }

      .chess-piece {
        font-size: 1.7rem;
      }

      .chess-piece--pawn {
        font-size: 1.5rem;
      }

      .chess-piece--knight {
        font-size: 1.6rem;
      }

      .chess-piece--bishop {
        font-size: 1.6rem;
      }

      .chess-piece--rook {
        font-size: 1.6rem;
      }

      .chess-piece--queen {
        font-size: 1.8rem;
      }

      .chess-piece--king {
        font-size: 1.8rem;
      }

      .chess-board__ranks {
        height: 320px;
      }

      .chess-board__files {
        width: 320px;
      }

      .chess-board__label {
        height: 40px;
      }

      .chess-board__file-label {
        width: 40px;
      }

      .chess-sidebar {
        flex-direction: column;
        max-width: 320px;
        width: 100%;
        gap: 8px;
      }

      .chess-history__list {
        max-height: 120px;
      }

      .chess-promotion-dialog__option {
        width: 52px;
        height: 52px;
        font-size: 2.2rem;
      }

      .chess-status__turn {
        font-size: 0.875rem;
      }
    }

    /* Small mobile: max-width 360px */
    @media (max-width: 360px) {
      .chess-board {
        width: 272px;
        height: 272px;
      }

      .chess-square {
        width: 34px;
        height: 34px;
      }

      .chess-piece {
        font-size: 1.4rem;
      }

      .chess-piece--queen,
      .chess-piece--king {
        font-size: 1.5rem;
      }

      .chess-board__ranks {
        height: 272px;
      }

      .chess-board__files {
        width: 272px;
      }

      .chess-board__label {
        height: 34px;
      }

      .chess-board__file-label {
        width: 34px;
      }

      .chess-sidebar {
        max-width: 272px;
      }
    }

    /* Desktop large: min-width 1200px */
    @media (min-width: 1200px) {
      .chess-board {
        width: 560px;
        height: 560px;
      }

      .chess-square {
        width: 70px;
        height: 70px;
      }

      .chess-piece {
        font-size: 2.9rem;
      }

      .chess-piece--pawn {
        font-size: 2.5rem;
      }

      .chess-piece--queen,
      .chess-piece--king {
        font-size: 3rem;
      }

      .chess-board__ranks {
        height: 560px;
      }

      .chess-board__files {
        width: 560px;
      }

      .chess-board__label {
        height: 70px;
      }

      .chess-board__file-label {
        width: 70px;
      }

      .chess-sidebar {
        min-width: 220px;
        max-width: 280px;
      }
    }
  `;
}