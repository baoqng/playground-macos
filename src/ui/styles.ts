// bloom-deps:

export function injectStyles(): void {
  if (document.head.querySelector('style[data-xiangqi-styles="true"]')) {
    return;
  }

  const style = document.createElement('style');
  style.setAttribute('data-xiangqi-styles', 'true');
  style.textContent = `
    .game-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      font-family: sans-serif;
      padding: 20px;
    }

    .game-board {
      display: flex;
      flex-direction: column;
      border: 2px solid #333;
    }

    .board-row {
      display: flex;
      flex-direction: row;
    }

    .board-cell {
      width: 60px;
      height: 60px;
      border: 1px solid #333;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      background-color: #f0d9b5;
      position: relative;
    }

    .board-cell.selected {
      background-color: #bbdefb;
    }

    .board-cell.legal-target {
      background-color: #c8e6c9;
    }

    .board-cell.check-highlight {
      background-color: #ef9a9a;
    }

    .piece {
      font-size: 28px;
      font-weight: bold;
      user-select: none;
    }

    .piece-red {
      color: #d32f2f;
    }

    .piece-black {
      color: #212121;
    }

    .game-status {
      margin-top: 16px;
      text-align: center;
    }

    .turn-indicator {
      font-size: 20px;
      font-weight: bold;
    }

    .check-warning {
      font-size: 18px;
      color: #d32f2f;
      margin-top: 8px;
    }

    .game-over-message {
      font-size: 22px;
      font-weight: bold;
      color: #1b5e20;
    }

    .new-game-button {
      margin-top: 12px;
      padding: 8px 24px;
      font-size: 16px;
      cursor: pointer;
    }
  `;

  document.head.appendChild(style);
}