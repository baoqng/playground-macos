// bloom-deps:
import { GameState, Color } from './types';
import { getPieceSymbol } from './getPieceSymbol';

export function createBoardElement(state: GameState): HTMLElement {
  const boardDiv = document.createElement('div');
  boardDiv.classList.add('xiangqi-board');

  for (let r = 0; r <= 9; r++) {
    for (let c = 0; c <= 8; c++) {
      const cellDiv = document.createElement('div');
      cellDiv.classList.add('xiangqi-cell');
      cellDiv.setAttribute('data-row', String(r));
      cellDiv.setAttribute('data-col', String(c));

      if (r === 4 || r === 5) {
        cellDiv.classList.add('river');
      }

      if (
        state.selectedPosition !== null &&
        state.selectedPosition.row === r &&
        state.selectedPosition.col === c
      ) {
        cellDiv.classList.add('selected');
      }

      if (
        state.legalMovesForSelected.some(
          (pos) => pos.row === r && pos.col === c
        )
      ) {
        cellDiv.classList.add('legal-move');
      }

      if (
        state.generalInCheckPosition !== null &&
        state.generalInCheckPosition.row === r &&
        state.generalInCheckPosition.col === c
      ) {
        cellDiv.classList.add('in-check');
      }

      const piece = state.board[r] != null ? state.board[r][c] : null;
      if (piece !== null && piece !== undefined) {
        const pieceSpan = document.createElement('span');
        pieceSpan.classList.add('xiangqi-piece');

        if (piece.color === Color.RED) {
          pieceSpan.classList.add('red');
        } else if (piece.color === Color.BLACK) {
          pieceSpan.classList.add('black');
        }

        pieceSpan.textContent = getPieceSymbol(piece);
        cellDiv.appendChild(pieceSpan);
      }

      boardDiv.appendChild(cellDiv);
    }
  }

  return boardDiv;
}