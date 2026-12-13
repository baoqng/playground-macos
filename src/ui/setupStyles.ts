// bloom-deps:

export function setupStyles(): void {
  if (document.getElementById('xiangqi-styles')) {
    return;
  }

  const style = document.createElement('style');
  style.id = 'xiangqi-styles';
  style.textContent = `
    #xiangqi-root {
      font-family: 'Microsoft YaHei', 'SimHei', sans-serif;
      padding: 16px;
    }

    .xiangqi-board {
      display: grid;
      background: #DEB887;
      border: 2px solid #8B4513;
      max-width: 450px;
      margin: 0 auto;
    }

    .xiangqi-cell {
      border: 1px solid #8B4513;
      aspect-ratio: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      position: relative;
      min-height: 44px;
    }

    .xiangqi-piece {
      font-size: 1.4em;
      font-weight: bold;
      user-select: none;
    }

    .red-piece {
      color: #CC0000;
    }

    .black-piece {
      color: #000000;
    }

    .selected-cell {
      background-color: #FFFF99;
    }

    .valid-move-cell {
      background-color: #90EE90;
    }

    .river-row {
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.2em;
      color: #8B4513;
      background: #DEB887;
      border-left: 1px solid #8B4513;
      border-right: 1px solid #8B4513;
      padding: 8px 0;
    }

    .xiangqi-status {
      text-align: center;
      margin: 16px 0;
      font-size: 1.1em;
    }

    .turn-indicator {
      font-weight: bold;
      font-size: 1.2em;
    }

    .game-result {
      color: #CC0000;
      font-size: 1.4em;
    }

    .captured-pieces {
      margin-top: 12px;
    }

    .captured-red {
      color: #CC0000;
    }

    .captured-black {
      color: #000000;
    }

    .xiangqi-reset-btn {
      display: block;
      margin: 12px auto;
      padding: 8px 24px;
      font-size: 1em;
      cursor: pointer;
    }
  `;

  document.head.appendChild(style);
}