// bloom-deps:

export function createBoardElement(): { boardContainer: HTMLDivElement; cells: HTMLDivElement[][] } {
  const boardContainer = document.createElement('div');
  boardContainer.className = 'board-container';

  const boardGrid = document.createElement('div');
  boardGrid.className = 'board-grid';

  const cells: HTMLDivElement[][] = [];

  for (let row = 0; row <= 9; row++) {
    cells[row] = [];
    for (let col = 0; col <= 8; col++) {
      const cell = document.createElement('div');
      cell.className = 'board-cell';
      cell.setAttribute('data-row', String(row));
      cell.setAttribute('data-col', String(col));
      cells[row][col] = cell;
      boardGrid.appendChild(cell);
    }
  }

  boardContainer.appendChild(boardGrid);

  const riverLabel = document.createElement('div');
  riverLabel.className = 'river-label';
  riverLabel.textContent = '楚河          漢界';
  boardContainer.appendChild(riverLabel);

  return { boardContainer, cells };
}