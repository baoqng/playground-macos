// bloom-deps:

export function setupStyles(): void {
  const styleId = 'chess-styles';
  const existing = document.getElementById(styleId);
  if (existing) {
    existing.remove();
  }

  const style = document.createElement('style');
  style.id = styleId;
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

    .chess-square {
      width: 60px;
      height: 60px;
      display: flex;
      align-items: center;
      justify-content: center;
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
      background-color: #7fc97f !important;
      outline: 3px solid #3a7a3a;
      outline-offset: -3px;
    }

    .chess-square.highlight {
      background-color: #cdd16f !important;
    }

    .chess-square.highlight-capture {
      background-color: #e06060 !important;
    }

    .chess-square.last-move-from {
      background-color: #aaa23a !important;
    }

    .chess-square.last-move-to {
      background-color: #cdd26a !important;
    }

    .chess-square.in-check {
      background-color: #e74c3c !important;
    }

    .chess-piece {
      font-size: 42px;
      line-height: 1;
      user-select: none;
      cursor: pointer;
      text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.4);
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      height: 100%;
      transition: transform 0.1s ease;
    }

    .chess-piece:hover {
      transform: scale(1.1);
    }

    .chess-piece.white-piece {
      color: #ffffff;
      text-shadow:
        0 0 2px #000,
        1px 1px 3px rgba(0, 0, 0, 0.6);
    }

    .chess-piece.black-piece {
      color: #1a1a1a;
      text-shadow:
        0 0 2px rgba(255, 255, 255, 0.3),
        1px 1px 2px rgba(0, 0, 0, 0.3);
    }

    .chess-status {
      margin-top: 16px;
      font-size: 18px;
      font-weight: bold;
      color: #333;
      text-align: center;
      min-height: 28px;
      padding: 8px 16px;
      border-radius: 4px;
      background-color: #f8f8f8;
      border: 1px solid #ddd;
      box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
    }

    .chess-status.status-playing {
      color: #333;
      background-color: #f8f8f8;
    }

    .chess-status.status-check {
      color: #c0392b;
      background-color: #fdecea;
      border-color: #e74c3c;
    }

    .chess-status.status-checkmate {
      color: #7b241c;
      background-color: #fadbd8;
      border-color: #c0392b;
    }

    .chess-status.status-stalemate {
      color: #5d6d7e;
      background-color: #eaf0fb;
      border-color: #85929e;
    }

    .chess-coordinates {
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .chess-row-labels {
      display: flex;
      flex-direction: column;
      width: 20px;
      height: 480px;
    }

    .chess-row-label {
      height: 60px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      color: #666;
      font-weight: bold;
    }

    .chess-col-labels {
      display: flex;
      flex-direction: row;
      width: 480px;
      margin-left: 20px;
    }

    .chess-col-label {
      width: 60px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      color: #666;
      font-weight: bold;
      height: 20px;
    }

    .chess-controls {
      margin-top: 12px;
      display: flex;
      gap: 10px;
      align-items: center;
      justify-content: center;
    }

    .chess-btn {
      padding: 8px 16px;
      font-size: 14px;
      cursor: pointer;
      border: 1px solid #aaa;
      border-radius: 4px;
      background-color: #fff;
      color: #333;
      transition: background-color 0.2s;
    }

    .chess-btn:hover {
      background-color: #e0e0e0;
    }

    .chess-btn:active {
      background-color: #c0c0c0;
    }

    .chess-move-indicator {
      margin-top: 8px;
      font-size: 14px;
      color: #555;
      text-align: center;
    }

    .chess-turn-white {
      color: #333;
    }

    .chess-turn-black {
      color: #111;
    }
  `;

  try {
    document.head.appendChild(style);
  } catch (error) {
    console.error('Failed to inject chess styles into document head:', error);
    throw error;
  }
}