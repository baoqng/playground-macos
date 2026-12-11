// bloom-deps:

export function setupStyles(): void {
  const style = document.createElement('style');
  style.textContent = `
    #xiangqi-app {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      background-color: #F5F5DC;
      font-family: serif;
      padding: 20px;
      box-sizing: border-box;
    }

    .board-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      background-color: #DEB887;
      padding: 20px;
      border: 3px solid #8B4513;
      border-radius: 4px;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4);
    }

    .board-grid {
      display: grid;
      grid-template-columns: repeat(9, 60px);
      grid-template-rows: repeat(10, 60px);
      background-color: #DEB887;
      border: 2px solid #5C3317;
    }

    .board-cell {
      width: 60px;
      height: 60px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      box-sizing: border-box;
      border: 1px solid #5C3317;
      position: relative;
      background-color: transparent;
    }

    .board-cell:hover {
      background-color: rgba(255, 255, 255, 0.2);
    }

    .board-cell.selected {
      background-color: #FFFF00;
    }

    .board-cell.legal-move {
      background-color: rgba(0, 255, 0, 0.4);
    }

    .board-cell.selected.legal-move {
      background-color: #FFFF00;
    }

    .piece {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 50px;
      height: 50px;
      border-radius: 50%;
      font-size: 28px;
      font-weight: bold;
      cursor: pointer;
      user-select: none;
      border: 2px solid currentColor;
      background-color: #F5DEB3;
      box-shadow: 1px 1px 4px rgba(0, 0, 0, 0.5);
      z-index: 1;
      position: relative;
      line-height: 1;
    }

    .piece.red {
      color: #CC0000;
      border-color: #CC0000;
    }

    .piece.black {
      color: #000000;
      border-color: #000000;
    }

    .river-label {
      grid-column: 1 / -1;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 18px;
      font-weight: bold;
      color: #5C3317;
      letter-spacing: 8px;
      background-color: #DEB887;
      padding: 4px 0;
      width: 100%;
      text-align: center;
    }

    #status-bar {
      margin-top: 16px;
      font-size: 20px;
      font-weight: bold;
      text-align: center;
      color: #333333;
      min-height: 30px;
      padding: 8px 16px;
    }

    #game-over-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      background-color: rgba(0, 0, 0, 0.75);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      color: #FFFFFF;
      font-size: 32px;
      font-weight: bold;
      text-align: center;
    }

    #game-over-overlay .restart-button {
      margin-top: 24px;
      font-size: 20px;
      padding: 12px 32px;
      background-color: #CC0000;
      color: #FFFFFF;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-weight: bold;
    }

    #game-over-overlay .restart-button:hover {
      background-color: #990000;
    }
  `;
  document.head.appendChild(style);
}