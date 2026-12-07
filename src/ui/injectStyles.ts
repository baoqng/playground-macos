// bloom-deps:

export function injectStyles(): void {
  if (typeof document === 'undefined' || document === null) {
    throw new Error('document is undefined or null');
  }

  const target = document.head || document.body;
  if (!target) {
    throw new Error('document.head and document.body are both unavailable');
  }

  const style = document.createElement('style');
  style.textContent = `
    .chess-board {
      display: grid;
      grid-template-columns: repeat(8, 1fr);
      grid-template-rows: repeat(8, 1fr);
      width: 480px;
      height: 480px;
      border: 2px solid #333;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4);
    }

    .chess-square {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 60px;
      height: 60px;
      cursor: pointer;
      position: relative;
      box-sizing: border-box;
    }

    .chess-square.light {
      background-color: #f0d9b5;
    }

    .chess-square.dark {
      background-color: #b58863;
    }

    .chess-square.selected {
      background-color: #f6f669 !important;
      outline: 3px solid #baca2b;
      outline-offset: -3px;
    }

    .chess-square.legal-move::after {
      content: '';
      position: absolute;
      width: 30%;
      height: 30%;
      background-color: rgba(0, 0, 0, 0.25);
      border-radius: 50%;
      pointer-events: none;
    }

    .chess-square.legal-capture {
      outline: 4px solid rgba(0, 0, 0, 0.25);
      outline-offset: -4px;
    }

    .chess-square.in-check {
      background-color: rgba(255, 0, 0, 0.5) !important;
    }

    .chess-piece {
      font-size: 40px;
      line-height: 1;
      user-select: none;
      cursor: pointer;
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.1s ease;
    }

    .chess-piece:hover {
      transform: scale(1.1);
    }

    .chess-status {
      margin: 12px 0;
      font-size: 18px;
      font-weight: bold;
      text-align: center;
      color: #333;
      min-height: 28px;
      padding: 6px 12px;
      background-color: #f9f9f9;
      border: 1px solid #ddd;
      border-radius: 4px;
    }

    .chess-status.check {
      color: #c0392b;
      background-color: #fdecea;
      border-color: #c0392b;
    }

    .chess-status.checkmate {
      color: #922b21;
      background-color: #fdecea;
      border-color: #922b21;
      font-size: 20px;
    }

    .chess-status.stalemate {
      color: #7d6608;
      background-color: #fef9e7;
      border-color: #7d6608;
    }

    .new-game-button {
      display: block;
      margin: 10px auto;
      padding: 10px 24px;
      font-size: 16px;
      font-weight: bold;
      color: #fff;
      background-color: #2ecc71;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      transition: background-color 0.2s ease, transform 0.1s ease;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
    }

    .new-game-button:hover {
      background-color: #27ae60;
      transform: translateY(-1px);
    }

    .new-game-button:active {
      background-color: #1e8449;
      transform: translateY(0);
    }

    .chess-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 20px;
      font-family: Arial, sans-serif;
    }

    .chess-board-wrapper {
      display: flex;
      flex-direction: column;
      align-items: center;
    }
  `;

  target.appendChild(style);
}