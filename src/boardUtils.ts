// bloom-deps:
import { BoardState, Position, Piece, INITIAL_BOARD_SETUP } from './types';

export function createBoard(): BoardState {
  const board: BoardState = [];
  for (let row = 0; row < 11; row++) {
    const rowArr: (Piece | null)[] = [];
    for (let col = 0; col < 10; col++) {
      rowArr.push(null);
    }
    board.push(rowArr);
  }
  return board;
}

export function initBoard(): BoardState {
  const board = createBoard();
  for (const entry of INITIAL_BOARD_SETUP) {
    const { piece, pos } = entry;
    if (
      pos.row >= 1 && pos.row <= 10 &&
      pos.col >= 1 && pos.col <= 9
    ) {
      board[pos.row][pos.col] = { type: piece.type, color: piece.color };
    }
  }
  return board;
}

export function cloneBoard(board: BoardState): BoardState {
  const clone: BoardState = [];
  for (let row = 0; row < board.length; row++) {
    const rowArr: (Piece | null)[] = [];
    const sourceRow = board[row];
    for (let col = 0; col < sourceRow.length; col++) {
      const cell = sourceRow[col];
      if (cell === null || cell === undefined) {
        rowArr.push(null);
      } else {
        rowArr.push({ type: cell.type, color: cell.color });
      }
    }
    clone.push(rowArr);
  }
  return clone;
}

export function getCell(board: BoardState, pos: Position): Piece | null {
  if (pos.row < 1 || pos.row > 10 || pos.col < 1 || pos.col > 9) {
    return null;
  }
  const cell = board[pos.row][pos.col];
  return cell !== undefined ? cell : null;
}

export function setCell(board: BoardState, pos: Position, piece: Piece | null): void {
  if (pos.row < 1 || pos.row > 10 || pos.col < 1 || pos.col > 9) {
    return;
  }
  board[pos.row][pos.col] = piece;
}

export function isInBounds(pos: Position): boolean {
  return pos.row >= 1 && pos.row <= 10 && pos.col >= 1 && pos.col <= 9;
}