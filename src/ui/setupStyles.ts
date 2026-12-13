// bloom-deps:

export function setupStyles(): void {
  if (document.getElementById('xiangqi-styles')) {
    return;
  }

  const style = document.createElement('style');
  style.id = 'xiangqi-styles';
  style.textContent = `
    .xiangqi-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      font-family: 'Microsoft YaHei', 'SimHei', sans-serif;
    }

    .xiangqi-board {
      display: flex;
      flex-direction: column;
      border: 2px solid #8B4513;
      background: #DEB887;
      margin: 0 auto;
      width: fit-content;
    }

    .board-row {
      display: flex;
    }

    .board-cell {
      width: 60px;
      height: 60px;
      border: 1px solid #8B4513;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      position: relative;
      box-sizing: border-box;
    }

    .board-cell.selected {
      background-color: rgba(255, 255, 0, 0.5);
    }

    .board-cell.valid-move {
      background-color: rgba(0, 255, 0, 0.3);
    }

    .piece {
      font-size: 28px;
      font-weight: bold;
      user-select: none;
    }

    .piece-red {
      color: #CC0000;
    }

    .piece-black {
      color: #000000;
    }

    .river {
      display: flex;
      align-items: center;
      justify-content: center;
      height: 60px;
      font-size: 24px;
      background: #DEB887;
      border-left: 2px solid #8B4513;
      border-right: 2px solid #8B4513;
      font-style: italic;
      color: #8B4513;
    }

    .game-status {
      text-align: center;
      margin: 20px;
      font-size: 18px;
    }

    .turn-indicator {
      margin-bottom: 10px;
      font-weight: bold;
      font-size: 22px;
    }

    .captured-pieces {
      display: flex;
      justify-content: space-around;
      margin: 10px 0;
    }

    .captured-red {
      color: #CC0000;
    }

    .captured-black {
      color: #000000;
    }

    .move-count {
      margin-top: 10px;
    }
  `;

  document.head.appendChild(style);
}