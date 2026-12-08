// bloom-deps:

export function setupStyles(): void {
  const style = document.createElement('style');
  style.textContent = `
    .chess-board {
      display: grid;
      grid-template-columns: repeat(8, 1fr);
      grid-template-rows: repeat(8, 1fr);
      width: 480px;
      height: 480px;
      border: 2px solid #333;
    }

    .square {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 60px;
      height: 60px;
      box-sizing: border-box;
      cursor: default;
    }

    .light {
      background-color: #f0d9b5;
    }

    .dark {
      background-color: #b58863;
    }

    .highlight {
      background-color: #f6f669;
    }

    .piece {
      font-size: 40px;
      cursor: pointer;
      user-select: none;
      line-height: 1;
    }

    .game-info {
      display: flex;
      flex-direction: column;
      align-items: center;
      margin-top: 16px;
      font-size: 18px;
      font-family: sans-serif;
    }

    .game-info .turn-indicator {
      margin-bottom: 8px;
      font-weight: bold;
    }

    .game-info .status {
      color: #c00;
      font-weight: bold;
    }
  `;
  document.head.appendChild(style);
}