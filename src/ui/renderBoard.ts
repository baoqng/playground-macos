// bloom-deps:
import { BoardState } from '../types';
import { pieceToUnicode } from './pieceToUnicode';

export function renderBoard(boardEl: HTMLDivElement, state: BoardState): void {
  if (boardEl === null || boardEl === undefined) {
    throw new Error('boardEl is null or undefined');
  }

  if (!boardEl.children || boardEl.children.length === 0) {
    throw new Error('boardEl.children is empty or missing expected square elements');
  }

  if (state === null || state === undefined) {
    throw new Error('state is null or undefined');
  }

  if (
    !state.board ||
    !Array.isArray(state.board) ||
    state.board.length !== 8 ||
    !state.board.every((row) => Array.isArray(row) && row.length === 8)
  ) {
    throw new Error('state.board is not an 8×8 array structure');
  }

  const squares = boardEl.children;

  for (let i = 0; i < squares.length; i++) {
    const square = squares[i] as HTMLElement;

    const rawRow = square.dataset.row;
    const rawCol = square.dataset.col;

    if (rawRow === undefined || rawRow === null || rawRow === '') {
      throw new Error(`Square at index ${i} lacks dataset.row attribute`);
    }

    if (rawCol === undefined || rawCol === null || rawCol === '') {
      throw new Error(`Square at index ${i} lacks dataset.col attribute`);
    }

    const row = parseInt(rawRow, 10);
    const col = parseInt(rawCol, 10);

    if (isNaN(row) || row < 0 || row > 7) {
      throw new Error(
        `Square at index ${i} has invalid dataset.row value "${rawRow}" — must be an integer in range [0, 7]`
      );
    }

    if (isNaN(col) || col < 0 || col > 7) {
      throw new Error(
        `Square at index ${i} has invalid dataset.col value "${rawCol}" — must be an integer in range [0, 7]`
      );
    }

    const piece = state.board[row][col];

    if (piece !== null && piece !== undefined) {
      square.textContent = pieceToUnicode(piece);
    } else {
      square.textContent = '';
    }
  }
}