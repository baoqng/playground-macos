// bloom-deps:

export function setupStyles(): void {
  if (document.head.querySelector('#chess-styles') !== null) {
    return;
  }

  const style = document.createElement('style');
  style.id = 'chess-styles';
  style.textContent = `
    .light-square {
      background-color: #f0d9b5;
    }
    .dark-square {
      background-color: #b58863;
    }
    .highlight {
      background-color: rgba(255, 255, 0, 0.4);
    }
    .selected {
      background-color: rgba(0, 255, 0, 0.4);
    }
    .chess-board {
      display: grid;
      grid-template-columns: repeat(8, 60px);
      grid-template-rows: repeat(8, 60px);
      border: 2px solid #333;
    }
    .chess-square {
      width: 60px;
      height: 60px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 40px;
      cursor: pointer;
      user-select: none;
    }
    .status-display {
      margin-top: 10px;
      font-size: 20px;
      font-weight: bold;
    }
    #chess-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 20px;
    }
  `;

  document.head.appendChild(style);
}