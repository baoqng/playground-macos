// bloom-deps:
import { Board, Position, Piece } from './types';

export function initBoard(): Board {
  const board: Board = [];

  for (let r = 0; r < 11; r++) {
    board[r] = [];
    for (let c = 0; c < 10; c++) {
      board[r][c] = null;
    }
  }

  // Red pieces - row 1 (bottom)
  board[1][1] = { type: 'chariot', color: 'red', label: '俥' };
  board[1][2] = { type: 'horse', color: 'red', label: '傌' };
  board[1][3] = { type: 'elephant', color: 'red', label: '相' };
  board[1][4] = { type: 'advisor', color: 'red', label: '仕' };
  board[1][5] = { type: 'general', color: 'red', label: '帥' };
  board[1][6] = { type: 'advisor', color: 'red', label: '仕' };
  board[1][7] = { type: 'elephant', color: 'red', label: '相' };
  board[1][8] = { type: 'horse', color: 'red', label: '傌' };
  board[1][9] = { type: 'chariot', color: 'red', label: '俥' };

  // Row 2: all null (already null)

  // Row 3: cannons
  board[3][2] = { type: 'cannon', color: 'red', label: '炮' };
  board[3][8] = { type: 'cannon', color: 'red', label: '炮' };

  // Row 4: soldiers
  board[4][1] = { type: 'soldier', color: 'red', label: '兵' };
  board[4][3] = { type: 'soldier', color: 'red', label: '兵' };
  board[4][5] = { type: 'soldier', color: 'red', label: '兵' };
  board[4][7] = { type: 'soldier', color: 'red', label: '兵' };
  board[4][9] = { type: 'soldier', color: 'red', label: '兵' };

  // Row 5: all null (already null)
  // Row 6: all null (already null)

  // Row 7: black soldiers
  board[7][1] = { type: 'soldier', color: 'black', label: '卒' };
  board[7][3] = { type: 'soldier', color: 'black', label: '卒' };
  board[7][5] = { type: 'soldier', color: 'black', label: '卒' };
  board[7][7] = { type: 'soldier', color: 'black', label: '卒' };
  board[7][9] = { type: 'soldier', color: 'black', label: '卒' };

  // Row 8: black cannons
  board[8][2] = { type: 'cannon', color: 'black', label: '砲' };
  board[8][8] = { type: 'cannon', color: 'black', label: '砲' };

  // Row 9: all null (already null)

  // Row 10: black pieces (top)
  board[10][1] = { type: 'chariot', color: 'black', label: '車' };
  board[10][2] = { type: 'horse', color: 'black', label: '馬' };
  board[10][3] = { type: 'elephant', color: 'black', label: '象' };
  board[10][4] = { type: 'advisor', color: 'black', label: '士' };
  board[10][5] = { type: 'general', color: 'black', label: '將' };
  board[10][6] = { type: 'advisor', color: 'black', label: '士' };
  board[10][7] = { type: 'elephant', color: 'black', label: '象' };
  board[10][8] = { type: 'horse', color: 'black', label: '馬' };
  board[10][9] = { type: 'chariot', color: 'black', label: '車' };

  return board;
}

export function cloneBoard(board: Board): Board {
  const clone: Board = [];
  for (let r = 0; r < board.length; r++) {
    clone[r] = [];
    for (let c = 0; c < board[r].length; c++) {
      const piece = board[r][c];
      if (piece === null || piece === undefined) {
        clone[r][c] = null;
      } else {
        clone[r][c] = { ...piece };
      }
    }
  }
  return clone;
}

export function getCell(board: Board, pos: Position): Piece | null {
  if (pos.row < 1 || pos.row > 10 || pos.col < 1 || pos.col > 9) {
    return null;
  }
  const piece = board[pos.row][pos.col];
  return piece !== undefined ? piece : null;
}

export function setCell(board: Board, pos: Position, piece: Piece | null): void {
  if (pos.row < 1 || pos.row > 10 || pos.col < 1 || pos.col > 9) {
    return;
  }
  board[pos.row][pos.col] = piece;
}

export function serializeBoard(board: Board): string {
  const rows: string[] = [];
  for (let r = 1; r <= 10; r++) {
    const cells: string[] = [];
    for (let c = 1; c <= 9; c++) {
      const piece = board[r] !== undefined ? board[r][c] : undefined;
      if (piece === null || piece === undefined) {
        cells.push('.');
      } else {
        cells.push(`${piece.type}${piece.color}`);
      }
    }
    rows.push(cells.join(','));
  }
  return rows.join('/');
}