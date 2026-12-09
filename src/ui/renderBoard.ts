// bloom-deps:
import { BoardState, Square, Move } from '../types';
import { pieceToUnicode } from './pieceToUnicode';

export function renderBoard(
  boardEl: HTMLElement,
  state: BoardState,
  selectedSquare: Square | null,
  legalMoves: Move[]
): void {
  const highlightTargets = new Set<string>(
    legalMoves.map((move) => `${move.to.row},${move.to.col}`)
  );

  const squareDivs = boardEl.querySelectorAll<HTMLElement>('div[data-row][data-col]');

  squareDivs.forEach((div) => {
    const row = parseInt(div.getAttribute('data-row') ?? '0', 10);
    const col = parseInt(div.getAttribute('data-col') ?? '0', 10);

    const piece = state.board[row][col];
    div.textContent = piece !== null ? pieceToUnicode(piece) : '';

    if (
      selectedSquare !== null &&
      selectedSquare.row === row &&
      selectedSquare.col === col
    ) {
      div.classList.add('selected');
    } else {
      div.classList.remove('selected');
    }

    if (highlightTargets.has(`${row},${col}`)) {
      div.classList.add('highlight');
    } else {
      div.classList.remove('highlight');
    }
  });
}