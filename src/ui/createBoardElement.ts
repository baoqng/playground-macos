// bloom-deps:

export function createBoardElement(onClick: (row: number, col: number) => void): HTMLElement {
  const boardEl = document.createElement('div');
  boardEl.className = 'chess-board';

  for (let row = 7; row >= 0; row--) {
    for (let col = 0; col < 8; col++) {
      const square = document.createElement('div');
      const colorClass = (row + col) % 2 === 0 ? 'light' : 'dark';
      square.className = `square ${colorClass}`;
      square.setAttribute('data-row', String(row));
      square.setAttribute('data-col', String(col));
      square.addEventListener('click', () => {
        onClick(row, col);
      });
      boardEl.appendChild(square);
    }
  }

  return boardEl;
}