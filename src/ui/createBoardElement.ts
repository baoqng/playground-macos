// bloom-deps:

export function createBoardElement(): HTMLDivElement {
  const boardEl = document.createElement('div');
  boardEl.className = 'chess-board';

  for (let displayRow = 0; displayRow < 8; displayRow++) {
    const boardRow = 7 - displayRow;
    for (let col = 0; col < 8; col++) {
      const square = document.createElement('div');
      const colorClass = (boardRow + col) % 2 === 0 ? 'light' : 'dark';
      square.className = `square ${colorClass}`;
      square.dataset.row = String(boardRow);
      square.dataset.col = String(col);
      boardEl.appendChild(square);
    }
  }

  return boardEl;
}