// bloom-deps:

export function createBoardElement(onClick: (row: number, col: number) => void): HTMLElement {
  const container = document.createElement('div');
  container.className = 'chess-container';

  const board = document.createElement('div');
  board.className = 'chess-board';

  for (let row = 7; row >= 0; row--) {
    for (let col = 0; col < 8; col++) {
      const square = document.createElement('div');
      square.className = 'square ' + ((row + col) % 2 === 0 ? 'light' : 'dark');
      square.setAttribute('data-row', String(row));
      square.setAttribute('data-col', String(col));
      square.addEventListener('click', () => {
        onClick(row, col);
      });
      board.appendChild(square);
    }
  }

  container.appendChild(board);
  return container;
}