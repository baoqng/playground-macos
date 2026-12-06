// bloom-deps:

export function createStyles(): void {
  if (!document.head) {
    throw new Error('document.head is null or undefined');
  }

  const style = document.createElement('style');

  style.textContent = `
    /* ===== RESET & BASE ===== */
    *, *::before, *::after {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      background-color: #1a1a2e;
      color: #eee;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: flex-start;
    }

    /* ===== LAYOUT ===== */
    .chess-app {
      display: flex;
      flex-direction: row;
      align-items: flex-start;
      justify-content: center;
      gap: 24px;
      padding: 24px;
      width: 100%;
      max-width: 1200px;
      flex-wrap: wrap;
    }

    .chess-main {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
    }

    /* ===== BOARD ===== */
    .chess-board-container {
      display: flex;
      flex-direction: column;
      align-items: center;
    }

    .chess-board {
      display: grid;
      grid-template-columns: repeat(8, 1fr);
      grid-template-rows: repeat(8, 1fr);
      width: min(80vw, 560px);
      height: min(80vw, 560px);
      border: 3px solid #8b6914;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.6);
    }

    @media (max-width: 768px) {
      .chess-board {
        width: min(96vw, 400px);
        height: min(96vw, 400px);
      }

      .chess-app {
        flex-direction: column;
        align-items: center;
        padding: 12px;
        gap: 12px;
      }
    }

    @media (max-width: 480px) {
      .chess-board {
        width: 96vw;
        height: 96vw;
      }

      .chess-app {
        padding: 8px;
        gap: 8px;
      }
    }

    /* ===== SQUARES ===== */
    .chess-square {
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
      cursor: pointer;
      transition: background-color 0.1s ease;
      aspect-ratio: 1;
    }

    .chess-square.light {
      background-color: #f0d9b5;
    }

    .chess-square.dark {
      background-color: #b58863;
    }

    .chess-square:hover {
      filter: brightness(1.1);
    }

    /* ===== COORDINATE LABELS ===== */
    .chess-square .coord-label {
      position: absolute;
      font-size: 10px;
      font-weight: bold;
      color: rgba(0, 0, 0, 0.4);
      pointer-events: none;
    }

    .chess-square.light .coord-label {
      color: rgba(181, 136, 99, 0.8);
    }

    .chess-square.dark .coord-label {
      color: rgba(240, 217, 181, 0.8);
    }

    .coord-label.rank {
      top: 2px;
      left: 3px;
    }

    .coord-label.file {
      bottom: 2px;
      right: 3px;
    }

    /* ===== HIGHLIGHT / SELECTION ===== */
    .chess-square.selected {
      background-color: #f6f669 !important;
    }

    .chess-square.legal-move::after {
      content: '';
      position: absolute;
      width: 30%;
      height: 30%;
      border-radius: 50%;
      background-color: rgba(0, 0, 0, 0.2);
      pointer-events: none;
    }

    .chess-square.legal-capture::after {
      content: '';
      position: absolute;
      inset: 0;
      border-radius: 0;
      background-color: transparent;
      border: 4px solid rgba(0, 0, 0, 0.2);
      pointer-events: none;
      width: 100%;
      height: 100%;
    }

    .chess-square.last-move-from,
    .chess-square.last-move-to {
      background-color: rgba(246, 246, 105, 0.5) !important;
    }

    .chess-square.in-check {
      background-color: rgba(220, 50, 50, 0.7) !important;
    }

    /* ===== CHESS PIECES ===== */
    .chess-piece {
      width: 85%;
      height: 85%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: clamp(20px, 6vw, 44px);
      cursor: grab;
      user-select: none;
      position: relative;
      z-index: 1;
      transition: transform 0.1s ease;
      line-height: 1;
    }

    .chess-piece:active {
      cursor: grabbing;
      transform: scale(1.15);
    }

    .chess-piece.white-piece {
      color: #fff;
      text-shadow:
        0 0 2px #000,
        0 1px 3px rgba(0, 0, 0, 0.8),
        1px 1px 2px rgba(0, 0, 0, 0.6);
      filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.5));
    }

    .chess-piece.black-piece {
      color: #1a1a1a;
      text-shadow:
        0 0 2px rgba(255, 255, 255, 0.3),
        0 1px 2px rgba(0, 0, 0, 0.8);
      filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.5));
    }

    @media (max-width: 768px) {
      .chess-piece {
        font-size: clamp(16px, 5vw, 36px);
      }
    }

    @media (max-width: 480px) {
      .chess-piece {
        font-size: clamp(14px, 10vw, 32px);
      }
    }

    /* ===== STATUS BAR ===== */
    .game-status-bar {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      width: 100%;
      max-width: 560px;
      padding: 12px 16px;
      background-color: #16213e;
      border-radius: 8px;
      border: 1px solid #0f3460;
    }

    .turn-indicator {
      font-size: 18px;
      font-weight: 600;
      text-align: center;
    }

    .turn-indicator.white-turn {
      color: #f0d9b5;
    }

    .turn-indicator.black-turn {
      color: #b58863;
    }

    .game-status-message {
      font-size: 14px;
      font-weight: 500;
      text-align: center;
      padding: 4px 12px;
      border-radius: 4px;
    }

    .game-status-message.check {
      background-color: rgba(220, 50, 50, 0.3);
      color: #ff6b6b;
      border: 1px solid rgba(220, 50, 50, 0.5);
    }

    .game-status-message.checkmate {
      background-color: rgba(220, 50, 50, 0.4);
      color: #ff4444;
      border: 1px solid rgba(220, 50, 50, 0.6);
      font-size: 16px;
      font-weight: 700;
    }

    .game-status-message.stalemate,
    .game-status-message.draw {
      background-color: rgba(100, 100, 220, 0.3);
      color: #9b9bff;
      border: 1px solid rgba(100, 100, 220, 0.5);
      font-size: 16px;
      font-weight: 700;
    }

    .game-status-message.playing {
      background-color: transparent;
      color: #aaa;
    }

    /* ===== SIDEBAR ===== */
    .chess-sidebar {
      display: flex;
      flex-direction: column;
      gap: 16px;
      min-width: 220px;
      max-width: 280px;
      flex: 1;
    }

    .sidebar-section {
      background-color: #16213e;
      border: 1px solid #0f3460;
      border-radius: 8px;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .sidebar-section-title {
      font-size: 14px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #8b9dc3;
      border-bottom: 1px solid #0f3460;
      padding-bottom: 8px;
      margin-bottom: 4px;
    }

    @media (max-width: 768px) {
      .chess-sidebar {
        flex-direction: row;
        max-width: 100%;
        width: 100%;
        flex-wrap: wrap;
      }

      .sidebar-section {
        flex: 1;
        min-width: 140px;
      }
    }

    /* ===== CAPTURED PIECES ===== */
    .captured-pieces-container {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .captured-pieces-row {
      display: flex;
      flex-direction: row;
      align-items: center;
      gap: 4px;
      flex-wrap: wrap;
      min-height: 24px;
    }

    .captured-pieces-label {
      font-size: 11px;
      color: #8b9dc3;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-bottom: 2px;
    }

    .captured-piece-icon {
      font-size: 18px;
      line-height: 1;
      opacity: 0.85;
    }

    .captured-piece-icon.white-piece {
      color: #fff;
      text-shadow: 0 0 2px #000;
    }

    .captured-piece-icon.black-piece {
      color: #1a1a1a;
      text-shadow: 0 0 2px rgba(255,255,255,0.4);
    }

    /* ===== MOVE HISTORY ===== */
    .move-history-list {
      display: flex;
      flex-direction: column;
      gap: 2px;
      max-height: 240px;
      overflow-y: auto;
      font-size: 13px;
      font-family: 'Courier New', Courier, monospace;
      scrollbar-width: thin;
      scrollbar-color: #0f3460 transparent;
    }

    .move-history-list::-webkit-scrollbar {
      width: 4px;
    }

    .move-history-list::-webkit-scrollbar-track {
      background: transparent;
    }

    .move-history-list::-webkit-scrollbar-thumb {
      background-color: #0f3460;
      border-radius: 2px;
    }

    .move-history-entry {
      display: flex;
      flex-direction: row;
      gap: 8px;
      padding: 2px 4px;
      border-radius: 3px;
    }

    .move-history-entry:nth-child(even) {
      background-color: rgba(255, 255, 255, 0.03);
    }

    .move-history-number {
      color: #8b9dc3;
      min-width: 24px;
    }

    .move-history-white {
      color: #f0d9b5;
      min-width: 60px;
    }

    .move-history-black {
      color: #b58863;
    }

    /* ===== BUTTONS ===== */
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 10px 20px;
      border: none;
      border-radius: 6px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      transition: background-color 0.2s ease, transform 0.1s ease, box-shadow 0.2s ease;
      text-align: center;
      outline: none;
      user-select: none;
      letter-spacing: 0.03em;
    }

    .btn:active {
      transform: scale(0.97);
    }

    .btn:focus-visible {
      box-shadow: 0 0 0 3px rgba(99, 179, 237, 0.6);
    }

    .btn-primary {
      background-color: #2b6cb0;
      color: #fff;
    }

    .btn-primary:hover {
      background-color: #2c5282;
    }

    .btn-secondary {
      background-color: #4a5568;
      color: #fff;
    }

    .btn-secondary:hover {
      background-color: #2d3748;
    }

    .btn-danger {
      background-color: #c53030;
      color: #fff;
    }

    .btn-danger:hover {
      background-color: #9b2c2c;
    }

    .btn-success {
      background-color: #276749;
      color: #fff;
    }

    .btn-success:hover {
      background-color: #22543d;
    }

    .btn-block {
      width: 100%;
    }

    .btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
      transform: none;
    }

    /* ===== MODAL ===== */
    .modal-overlay {
      position: fixed;
      inset: 0;
      background-color: rgba(0, 0, 0, 0.75);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      animation: fadeIn 0.15s ease;
    }

    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    .modal-dialog {
      background-color: #16213e;
      border: 1px solid #0f3460;
      border-radius: 12px;
      padding: 32px;
      max-width: 420px;
      width: 90%;
      display: flex;
      flex-direction: column;
      gap: 20px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.8);
      animation: slideIn 0.2s ease;
    }

    @keyframes slideIn {
      from { transform: translateY(-20px); opacity: 0; }
      to { transform: translateY(0); opacity: 1; }
    }

    .modal-title {
      font-size: 20px;
      font-weight: 700;
      text-align: center;
      color: #fff;
    }

    .modal-body {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .modal-message {
      font-size: 15px;
      text-align: center;
      color: #cbd5e0;
      line-height: 1.6;
    }

    .modal-actions {
      display: flex;
      flex-direction: row;
      gap: 12px;
      justify-content: center;
      flex-wrap: wrap;
    }

    /* ===== PROMOTION MODAL ===== */
    .promotion-modal-overlay {
      position: fixed;
      inset: 0;
      background-color: rgba(0, 0, 0, 0.8);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1100;
    }

    .promotion-dialog {
      background-color: #16213e;
      border: 2px solid #8b6914;
      border-radius: 12px;
      padding: 24px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 20px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.9);
    }

    .promotion-title {
      font-size: 18px;
      font-weight: 700;
      color: #f0d9b5;
      text-align: center;
    }

    .promotion-pieces {
      display: flex;
      flex-direction: row;
      gap: 12px;
    }

    .promotion-piece-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 70px;
      height: 70px;
      font-size: 48px;
      cursor: pointer;
      border: 2px solid transparent;
      border-radius: 8px;
      background-color: #0f3460;
      transition: border-color 0.15s ease, background-color 0.15s ease, transform 0.1s ease;
      line-height: 1;
    }

    .promotion-piece-btn:hover {
      border-color: #8b6914;
      background-color: #1a4a7a;
      transform: scale(1.1);
    }

    .promotion-piece-btn:focus-visible {
      outline: 2px solid #63b3ed;
      outline-offset: 2px;
    }

    @media (max-width: 480px) {
      .promotion-piece-btn {
        width: 56px;
        height: 56px;
        font-size: 36px;
      }

      .promotion-dialog {
        padding: 16px;
      }
    }

    /* ===== GAME OVER OVERLAY ===== */
    .game-over-banner {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      padding: 16px 24px;
      background-color: rgba(22, 33, 62, 0.95);
      border: 2px solid #8b6914;
      border-radius: 10px;
      text-align: center;
      width: 100%;
      max-width: 560px;
    }

    .game-over-title {
      font-size: 24px;
      font-weight: 800;
      color: #f0d9b5;
      text-transform: uppercase;
      letter-spacing: 0.1em;
    }

    .game-over-subtitle {
      font-size: 15px;
      color: #cbd5e0;
    }

    /* ===== TURN COLOR INDICATOR ===== */
    .color-indicator {
      display: inline-block;
      width: 16px;
      height: 16px;
      border-radius: 50%;
      border: 2px solid rgba(255, 255, 255, 0.3);
      vertical-align: middle;
      margin-right: 6px;
    }

    .color-indicator.white {
      background-color: #f0d9b5;
    }

    .color-indicator.black {
      background-color: #2d2d2d;
    }

    /* ===== BOARD COORDINATES WRAPPER ===== */
    .board-with-coords {
      display: flex;
      flex-direction: row;
      gap: 4px;
      align-items: center;
    }

    .board-rank-labels {
      display: flex;
      flex-direction: column;
      justify-content: space-around;
      height: min(80vw, 560px);
      font-size: 12px;
      color: #8b9dc3;
      font-weight: 600;
      padding: 2px 0;
    }

    .board-file-labels {
      display: flex;
      flex-direction: row;
      justify-content: space-around;
      width: min(80vw, 560px);
      font-size: 12px;
      color: #8b9dc3;
      font-weight: 600;
      padding: 2px 0;
    }

    @media (max-width: 768px) {
      .board-rank-labels,
      .board-file-labels {
        height: min(96vw, 400px);
        width: min(96vw, 400px);
      }
    }

    @media (max-width: 480px) {
      .board-rank-labels {
        height: 96vw;
      }

      .board-file-labels {
        width: 96vw;
      }

      .board-rank-labels,
      .board-file-labels {
        font-size: 10px;
      }
    }

    /* ===== UTILITY ===== */
    .visually-hidden {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border: 0;
    }

    .text-center {
      text-align: center;
    }

    .flex-row {
      display: flex;
      flex-direction: row;
    }

    .flex-col {
      display: flex;
      flex-direction: column;
    }

    .gap-sm { gap: 8px; }
    .gap-md { gap: 16px; }
    .gap-lg { gap: 24px; }
  `;

  document.head.appendChild(style);
}