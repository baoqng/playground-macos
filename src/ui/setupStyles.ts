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
      width: 60px;
      height: 60px;
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      box-sizing: border-box;
    }

    .light {
      background-color: #f0d9b5;
    }

    .dark {
      background-color: #b58863;
    }

    .highlight {
      background-color: rgba(0, 200, 100, 0.5);
    }

    .selected {
      background-color: rgba(255, 255, 0, 0.6);
    }

    .piece {
      font-size: 40px;
      line-height: 1;
      user-select: none;
      text-align: center;
      font-family: 'Segoe UI Symbol', 'Apple Color Emoji', serif;
    }

    .check-highlight {
      background-color: rgba(255, 0, 0, 0.5);
    }

    .status-text {
      font-size: 18px;
      font-weight: bold;
      font-family: Arial, sans-serif;
      text-align: center;
      margin: 10px 0;
      padding: 8px;
      display: block;
    }
  `;

  const target = document.head || document.body;
  target.appendChild(style);
}