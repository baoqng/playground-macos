// bloom-deps:

export function setupStyles(): void {
  if (document.getElementById('xiangqi-styles')) {
    return;
  }

  const style = document.createElement('style');
  style.id = 'xiangqi-styles';
  style.textContent = `
    #xiangqi-app {
      display: flex;
      flex-direction: column;
      align-items: center;
      font-family: sans-serif;
    }

    .xiangqi-board {
      display: grid;
      grid-template-columns: repeat(9, 60px);
      grid-template-rows: repeat(10, 60px);
      border: 2px solid #000;
      background: #f0d9b5;
      position: relative;
    }

    .xiangqi-cell {
      width: 60px;
      height: 60px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      position: relative;
      box-sizing: border-box;
      border: 1px solid #000;
    }

    .xiangqi-cell.river-south {
      border-bottom: none;
    }

    .xiangqi-cell.river-north {
      border-top: none;
    }

    .xiangqi-piece {
      font-size: 28px;
      font-weight: bold;
      z-index: 1;
      user-select: none;
    }

    .xiangqi-piece.red {
      color: #c00;
    }

    .xiangqi-piece.black {
      color: #000;
    }

    .xiangqi-cell.selected {
      background-color: #aaf;
    }

    .xiangqi-cell.valid-move {
      background-color: #afa;
    }

    .xiangqi-cell.last-move {
      background-color: #ffa;
    }

    .status-display {
      margin: 10px;
      font-size: 20px;
      font-weight: bold;
    }

    .captured-area {
      display: flex;
      gap: 5px;
      margin: 5px;
      min-height: 30px;
    }

    .game-info {
      display: flex;
      flex-direction: column;
      align-items: center;
      margin: 10px;
    }

    .river-label {
      grid-column: span 9;
      text-align: center;
      font-size: 18px;
      color: #666;
    }
  `;

  document.head.appendChild(style);
}