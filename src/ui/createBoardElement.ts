export function createBoardElement(container: HTMLElement): HTMLElement {
  const board = document.createElement('div');
  board.style.display = 'grid';
  board.style.gridTemplateColumns = 'repeat(8, 1fr)';
  board.style.gridTemplateRows = 'repeat(8, 1fr)';
  board.style.width = '100%';
  board.style.height = '100%';

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const square = document.createElement('div');
      square.dataset.row = String(row);
      square.dataset.col = String(col);

      const isLight = (row + col) % 2 === 0;
      square.className = isLight ? 'light-square' : 'dark-square';
      square.style.backgroundColor = isLight ? '#f0d9b5' : '#b58863';
      square.style.width = '100%';
      square.style.height = '100%';
      square.style.position = 'relative';
      square.style.boxSizing = 'border-box';

      board.appendChild(square);
    }
  }

  container.appendChild(board);
  return board;
}