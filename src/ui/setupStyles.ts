// bloom-deps:

export function setupStyles(): void {
  const style = document.createElement('style');
  style.textContent = `
    .chess-board {
      display: grid;
      grid-template-columns: repeat(8, 60px);
      grid-template-rows: repeat(8, 60px);
      width: 480px;
      height: 480px;
      border: 2px solid #333;
    }

    .square {
      width: 60px;
      height: 60px;
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
      cursor: default;
    }

    .light {
      background-color: #f0d9b5;
    }

    .dark {
      background-color: #b58863;
    }

    .highlight {
      background-color: rgba(255, 255, 0, 0.4);
    }

    .legal-move-dot::after {
      content: '';
      display: block;
      width: 20px;
      height: 20px;
      border-radius: 50%;
      background-color: rgba(0, 0, 0, 0.25);
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      pointer-events: none;
    }

    .piece {
      font-size: 40px;
      cursor: pointer;
      user-select: none;
      line-height: 1;
      position: relative;
      z-index: 1;
    }

    .status-display {
      margin-top: 12px;
      font-size: 18px;
      font-family: sans-serif;
      text-align: center;
      color: #333;
      min-height: 24px;
    }
  `;
  document.head.appendChild(style);
}