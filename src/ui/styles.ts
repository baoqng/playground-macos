// bloom-deps:

export function setupStyles(): void {
  if (document.querySelector('style[data-xiangqi-styles="true"]')) {
    return;
  }

  const style = document.createElement('style');
  style.setAttribute('data-xiangqi-styles', 'true');
  style.textContent = `
    .xiangqi-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      font-family: sans-serif;
    }

    .xiangqi-board {
      display: flex;
      flex-direction: column;
      border: 2px solid #333;
      background-color: #f0d9b5;
      margin: auto;
      max-width: 540px;
    }

    .board-row {
      display: flex;
      justify-content: center;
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
      box-sizing: border-box;
    }

    .piece {
      font-size: 28px;
      font-weight: bold;
      user-select: none;
    }

    .red-piece {
      color: #cc0000;
    }

    .black-piece {
      color: #000000;
    }

    .selected {
      background-color: #ffff00;
    }

    .valid-move {
      background-color: #90ee90;
    }

    .river {
      text-align: center;
      font-size: 24px;
      padding: 10px 0;
      font-style: italic;
      background: #f0d9b5;
    }

    .game-status {
      text-align: center;
      margin: 20px auto;
      font-size: 18px;
      max-width: 540px;
    }

    .turn-indicator {
      font-size: 22px;
      font-weight: bold;
      margin-bottom: 10px;
    }

    .check-warning {
      color: red;
      font-weight: bold;
      font-size: 20px;
    }

    .captured-pieces {
      margin-top: 10px;
    }

    .captured-red {
      color: #cc0000;
    }

    .captured-black {
      color: #000000;
    }

    .reset-button {
      margin-top: 15px;
      padding: 10px 20px;
      font-size: 16px;
      cursor: pointer;
    }
  `;

  document.head.appendChild(style);
}