// bloom-deps:

export function setupStyles(): void {
  if (document.getElementById('xiangqi-styles')) {
    return;
  }

  const style = document.createElement('style');
  style.id = 'xiangqi-styles';
  style.textContent = `
    .game-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      font-family: sans-serif;
    }

    .xiangqi-board {
      display: flex;
      flex-direction: column;
      border: 2px solid #333;
      background-color: #DEB887;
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
      position: relative;
      background-color: #DEB887;
    }

    .board-cell.selected {
      background-color: #FFFF00;
    }

    .board-cell.valid-move {
      background-color: #90EE90;
    }

    .piece {
      font-size: 28px;
      font-weight: bold;
      user-select: none;
    }

    .red-piece {
      color: #CC0000;
    }

    .black-piece {
      color: #000000;
    }

    .river {
      height: 50px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24px;
      background-color: #DEB887;
      border-left: 1px solid #333;
      border-right: 1px solid #333;
      letter-spacing: 4em;
    }

    .game-status {
      padding: 10px;
      font-size: 18px;
      text-align: center;
    }

    .turn-indicator {
      font-weight: bold;
      font-size: 20px;
    }

    .move-count {
      font-size: 14px;
      color: #555;
    }

    .captured-area {
      display: flex;
      justify-content: space-around;
      padding: 10px;
    }

    .captured-red {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
      flex-direction: column;
      align-items: center;
    }

    .captured-black {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
      flex-direction: column;
      align-items: center;
    }
  `;

  document.head.appendChild(style);
}