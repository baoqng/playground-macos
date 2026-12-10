// bloom-deps:

export function findSquareElement(boardElement: HTMLDivElement, row: number, col: number): HTMLDivElement | null {
  try {
    const squares = boardElement.querySelectorAll<HTMLDivElement>('div[data-row][data-col]');
    for (let i = 0; i < squares.length; i++) {
      const square = squares[i];
      if (square.dataset.row === String(row) && square.dataset.col === String(col)) {
        return square;
      }
    }
    return null;
  } catch (error) {
    console.error('findSquareElement: error querying board element', error);
    return null;
  }
}