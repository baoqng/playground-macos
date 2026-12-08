// bloom-deps:

export function createBoardElement(): { boardEl: HTMLElement; squareEls: HTMLElement[][] } {
  const boardEl = document.createElement('div');
  boardEl.className = 'chess-board';

  const squareEls: HTMLElement[][] = Array.from({ length: 8 }, () => new Array(8));

  for (let visualRow = 0; visualRow < 8; visualRow++) {
    const boardRow = 7 - visualRow;
    for (let col = 0; col < 8; col++) {
      const squareEl = document.createElement('div');
      squareEl.className = 'square ' + ((boardRow + col) % 2 === 0 ? 'light' : 'dark');
      boardEl.appendChild(squareEl);
      squareEls[boardRow][col] = squareEl;
    }
  }

  return { boardEl, squareEls };
}