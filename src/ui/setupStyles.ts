// bloom-deps:

export function setupStyles(): void {
  const style = document.createElement('style');
  style.textContent = `
    .light {
      background-color: #f0d9b5;
    }
    .dark {
      background-color: #b58863;
    }
    .highlight {
      background-color: #ffff00;
    }
    .board {
      display: grid;
      grid-template-columns: repeat(8, 60px);
      grid-template-rows: repeat(8, 60px);
    }
    .square {
      width: 60px;
      height: 60px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      font-size: 40px;
      user-select: none;
    }
    .status {
      font-size: 20px;
      margin: 10px;
      font-family: sans-serif;
    }
  `;
  document.head.appendChild(style);
}