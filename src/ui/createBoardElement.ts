// bloom-deps:
import { GameState, Position, Color } from '../types';
import { renderPiece } from './renderPiece';

export function createBoardElement(
  state: GameState,
  onCellClick: (pos: Position) => void
): HTMLElement {
  const boardEl = document.createElement('div');
  boardEl.className = 'xiangqi-board';

  for (let i = 0; i < 10; i++) {
    const rowEl = document.createElement('div');
    rowEl.className = 'board-row';

    for (let j = 0; j < 9; j++) {
      const cellEl = document.createElement('div');
      cellEl.className = 'board-cell';
      cellEl.setAttribute('data-row', String(i));
      cellEl.setAttribute('data-col', String(j));

      const piece = state.board[i][j];
      if (piece !== null) {
        const pieceSpan = document.createElement('span');
        pieceSpan.className = 'piece';
        if (piece.color === Color.RED) {
          pieceSpan.classList.add('red-piece');
        } else if (piece.color === Color.BLACK) {
          pieceSpan.classList.add('black-piece');
        }
        pieceSpan.textContent = renderPiece(piece);
        cellEl.appendChild(pieceSpan);
      }

      if (
        state.selectedPosition !== null &&
        state.selectedPosition.row === i &&
        state.selectedPosition.col === j
      ) {
        cellEl.classList.add('selected');
      }

      const isValidMove = state.validMoves.some(
        (move) => move.row === i && move.col === j
      );
      if (isValidMove) {
        cellEl.classList.add('valid-move');
      }

      const row = i;
      const col = j;
      cellEl.addEventListener('click', () => {
        onCellClick({ row, col });
      });

      rowEl.appendChild(cellEl);
    }

    boardEl.appendChild(rowEl);

    if (i === 4) {
      const riverEl = document.createElement('div');
      riverEl.className = 'river';
      riverEl.textContent = '楚河          漢界';
      boardEl.appendChild(riverEl);
    }
  }

  return boardEl;
}