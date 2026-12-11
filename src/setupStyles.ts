// bloom-deps:

export function setupStyles(): void {
  if (document.getElementById('xiangqi-styles')) {
    return;
  }

  const style = document.createElement('style');
  style.id = 'xiangqi-styles';
  style.textContent = `
    .xiangqi-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 20px;
    }

    .xiangqi-board {
      display: grid;
      grid-template-columns: repeat(9, 60px);
      grid-template-rows: repeat(10, 60px);
    }

    .xiangqi-cell {
      width: 60px;
      height: 60px;
      border: 1px solid #000;
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      background: #f0d9b5;
    }

    .xiangqi-cell.river {
      background: #e8c990;
    }

    .xiangqi-cell.selected {
      background: #7fc97f;
    }

    .xiangqi-cell.legal-move {
      background: #adf;
    }

    .xiangqi-cell.in-check {
      background: #f66;
    }

    .xiangqi-piece {
      font-size: 28px;
      font-weight: bold;
      user-select: none;
    }

    .xiangqi-piece.red {
      color: #c00;
    }

    .xiangqi-piece.black {
      color: #000;
    }

    .xiangqi-status {
      font-size: 20px;
      padding: 10px;
      text-align: center;
      margin-top: 10px;
    }
  `;

  document.head.appendChild(style);
}