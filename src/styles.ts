// bloom-deps:
export function injectStyles(): void {
  if (document.getElementById('xiangqi-styles')) {
    return;
  }

  const style = document.createElement('style');
  style.id = 'xiangqi-styles';
  style.textContent = `
    .app {
      display: flex;
      flex-direction: column;
      align-items: center;
      font-family: sans-serif;
      padding: 20px;
    }

    .game-board {
      display: grid;
      grid-template-columns: repeat(9, 60px);
      gap: 0;
      border: 2px solid #333;
      background: #f0d9b5;
    }

    .cell {
      width: 60px;
      height: 60px;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 1px solid #999;
      cursor: pointer;
      position: relative;
      box-sizing: border-box;
    }

    .cell.selected {
      background-color: #aaf;
    }

    .cell.legal-target {
      background-color: #afa;
    }

    .cell.in-check {
      background-color: #faa;
    }

    .red-piece span {
      color: #c00;
    }

    .black-piece span {
      color: #000;
    }

    .cell span {
      font-size: 28px;
      font-weight: bold;
      user-select: none;
    }

    .game-status {
      margin: 10px 0;
      font-size: 20px;
    }

    .check-warning {
      color: #c00;
      font-weight: bold;
      margin-left: 10px;
    }

    .new-game-button {
      margin-top: 15px;
      padding: 10px 20px;
      font-size: 16px;
      cursor: pointer;
    }
  `;

  document.head.appendChild(style);
}