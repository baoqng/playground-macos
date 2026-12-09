// bloom-deps:

export function createBoardElement(): { container: HTMLElement; squares: HTMLElement[][] } {
  const container = document.createElement('div');
  container.className = 'chess-container';

  const board = document.createElement('div');
  board.className = 'chess-board';

  const squares: HTMLElement[][] = Array.from({ length: 8 }, () => new Array(8));

  for (let row = 7; row >= 0; row--) {
    for (let col = 0; col < 8; col++) {
      const square = document.createElement('div');
      square.className = 'square';
      square.dataset.row = String(row);
      square.dataset.col = String(col);

      if ((row + col) % 2 === 1) {
        square.classList.add('light');
      } else {
        square.classList.add('dark');
      }

      squares[row][col] = square;
      board.appendChild(square);
    }
  }

  container.appendChild(board);

  return { container, squares };
}