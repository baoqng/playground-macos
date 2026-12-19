// bloom-deps:

export function injectStyles(): void {
  if (document.getElementById('xiangqi-styles')) {
    return;
  }

  const style = document.createElement('style');
  style.id = 'xiangqi-styles';
  style.textContent = `
    .board {
      display: grid;
      grid-template-columns: repeat(9, 60px);
      grid-template-rows: repeat(10, 60px);
      border: 2px solid #000;
      background: #f0d9b5;
    }

    .board-cell {
      width: 60px;
      height: 60px;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 1px solid #000;
      cursor: pointer;
      position: relative;
      box-sizing: border-box;
    }

    .board-cell.selected {
      background-color: #ffff00;
    }

    .board-cell.legal-target {
      background-color: #90ee90;
    }

    .board-cell.check-highlight {
      background-color: #ff6b6b;
    }

    .piece {
      font-size: 36px;
      font-weight: bold;
      user-select: none;
    }

    .piece.red {
      color: #cc0000;
    }

    .piece.black {
      color: #000000;
    }

    .game-status {
      font-size: 24px;
      margin: 16px 0;
      text-align: center;
      font-weight: bold;
    }

    .game-status.game-over {
      color: #cc0000;
    }

    .new-game-btn {
      font-size: 18px;
      padding: 8px 24px;
      cursor: pointer;
      margin: 8px 0;
    }

    .app-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 20px;
    }
  `;

  document.head.appendChild(style);
}