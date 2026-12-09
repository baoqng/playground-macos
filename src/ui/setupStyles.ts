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
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
    }

    .square {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 60px;
      height: 60px;
      cursor: pointer;
      position: relative;
      box-sizing: border-box;
    }

    .light {
      background-color: #f0d9b5;
    }

    .dark {
      background-color: #b58863;
    }

    .highlight {
      background-color: rgba(255, 255, 0, 0.5);
    }

    .selected {
      outline: 3px solid rgba(0, 128, 0, 0.8);
      outline-offset: -3px;
    }

    .piece {
      font-size: 40px;
      line-height: 1;
      text-align: center;
      user-select: none;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      height: 100%;
    }

    .status {
      margin-top: 16px;
      font-size: 18px;
      font-weight: bold;
      color: #333;
      text-align: center;
      min-height: 28px;
      padding: 8px 16px;
      background-color: #f5f5f5;
      border-radius: 4px;
      border: 1px solid #ddd;
    }

    .square.legal-move::after {
      content: '';
      position: absolute;
      width: 30%;
      height: 30%;
      background-color: rgba(0, 0, 0, 0.3);
      border-radius: 50%;
      pointer-events: none;
    }
  `;
  document.head.appendChild(style);
}