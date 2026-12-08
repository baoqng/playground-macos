// bloom-deps:

export function setupStyles(): void {
  const style = document.createElement('style');
  style.textContent = `
    .chess-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 20px;
      font-family: Arial, sans-serif;
    }

    .chess-board {
      display: grid;
      grid-template-columns: repeat(8, 1fr);
      grid-template-rows: repeat(8, 1fr);
      width: 480px;
      height: 480px;
      border: 2px solid #333;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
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

    .selected {
      background-color: rgba(255, 255, 0, 0.5);
    }

    .legal-move::after {
      content: '';
      position: absolute;
      width: 30%;
      height: 30%;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(0, 0, 0, 0.3) 0%, rgba(0, 0, 0, 0.2) 100%);
      pointer-events: none;
    }

    .legal-move {
      cursor: pointer;
    }

    .piece {
      font-size: 40px;
      cursor: pointer;
      user-select: none;
      line-height: 1;
      z-index: 1;
    }

    .status-bar {
      margin-top: 16px;
      font-size: 18px;
      font-weight: bold;
      color: #333;
      text-align: center;
      min-height: 28px;
      letter-spacing: 0.5px;
    }
  `;
  document.head.appendChild(style);
}