// bloom-deps:
import { GameState, Position } from '../types';
import { getPieceChar } from './getPieceChar';

export function renderBoard(
  container: HTMLElement,
  state: GameState,
  onCellClick: (pos: Position) => void
): void {
  container.innerHTML = '';

  const boardDiv = document.createElement('div');
  boardDiv.className = 'xiangqi-board';

  const lastMoveEntry = state.moveHistory.length > 0
    ? state.moveHistory[state.moveHistory.length - 1]
    : null;

  for (let displayRow = 0; displayRow <= 9; displayRow++) {
    const boardRow = 9 - displayRow;

    for (let col = 0; col <= 8; col++) {
      const cell = document.createElement('div');
      cell.className = 'xiangqi-cell';
      cell.dataset.row = String(boardRow);
      cell.dataset.col = String(col);

      if (boardRow === 4) {
        cell.classList.add('river-south');
      } else if (boardRow === 5) {
        cell.classList.add('river-north');
      }

      if (
        state.selectedPosition !== null &&
        state.selectedPosition.row === boardRow &&
        state.selectedPosition.col === col
      ) {
        cell.classList.add('selected');
      }

      const isValidMove = state.validMoves.some(
        (move) => move.to.row === boardRow && move.to.col === col
      );
      if (isValidMove) {
        cell.classList.add('valid-move');
      }

      if (lastMoveEntry !== null) {
        const { from, to } = lastMoveEntry.move;
        if (
          (from.row === boardRow && from.col === col) ||
          (to.row === boardRow && to.col === col)
        ) {
          cell.classList.add('last-move');
        }
      }

      const piece = state.board[boardRow][col];
      if (piece !== null) {
        const span = document.createElement('span');
        span.className = `xiangqi-piece ${piece.color}`;
        span.textContent = getPieceChar(piece);
        cell.appendChild(span);
      }

      const capturedBoardRow = boardRow;
      const capturedCol = col;
      cell.addEventListener('click', () => {
        onCellClick({ row: capturedBoardRow, col: capturedCol });
      });

      boardDiv.appendChild(cell);
    }
  }

  container.appendChild(boardDiv);
}