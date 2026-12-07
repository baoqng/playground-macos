// bloom-deps: vitest@^1

import { describe, it, expect, beforeEach } from 'vitest';
import { Piece, Color, GameState, Position } from '../types';
import { isKingInCheck } from '../detection/isKingInCheck';

function emptyBoard(): (Piece | null)[][] {
  return Array.from({ length: 8 }, () => Array(8).fill(null));
}

describe('isKingInCheck', () => {
  let board: (Piece | null)[][];

  beforeEach(() => {
    board = emptyBoard();
  });

  it('returns false when the white king is alone on the board with no attackers', () => {
    board[7][4] = { type: 'king', color: 'white' };
    expect(isKingInCheck(board, 'white')).toBe(false);
  });

  it('returns false when the black king is alone on the board with no attackers', () => {
    board[0][4] = { type: 'king', color: 'black' };
    expect(isKingInCheck(board, 'black')).toBe(false);
  });

  it('returns true when white king is attacked by a black rook on the same row', () => {
    board[7][4] = { type: 'king', color: 'white' };
    board[7][0] = { type: 'rook', color: 'black' };
    expect(isKingInCheck(board, 'white')).toBe(true);
  });

  it('returns true when white king is attacked by a black rook on the same column', () => {
    board[7][4] = { type: 'king', color: 'white' };
    board[0][4] = { type: 'rook', color: 'black' };
    expect(isKingInCheck(board, 'white')).toBe(true);
  });

  it('returns false when a friendly piece blocks a rook attack on the white king', () => {
    board[7][4] = { type: 'king', color: 'white' };
    board[7][2] = { type: 'rook', color: 'white' };
    board[7][0] = { type: 'rook', color: 'black' };
    expect(isKingInCheck(board, 'white')).toBe(false);
  });

  it('returns true when white king is attacked by a black bishop diagonally', () => {
    board[7][4] = { type: 'king', color: 'white' };
    board[4][1] = { type: 'bishop', color: 'black' };
    expect(isKingInCheck(board, 'white')).toBe(true);
  });

  it('returns false when a piece blocks a bishop attack on the white king', () => {
    board[7][4] = { type: 'king', color: 'white' };
    board[6][3] = { type: 'pawn', color: 'white' };
    board[4][1] = { type: 'bishop', color: 'black' };
    expect(isKingInCheck(board, 'white')).toBe(false);
  });

  it('returns true when white king is attacked by a black queen along a row', () => {
    board[7][4] = { type: 'king', color: 'white' };
    board[7][7] = { type: 'queen', color: 'black' };
    expect(isKingInCheck(board, 'white')).toBe(true);
  });

  it('returns true when white king is attacked by a black queen diagonally', () => {
    board[7][4] = { type: 'king', color: 'white' };
    board[3][0] = { type: 'queen', color: 'black' };
    expect(isKingInCheck(board, 'white')).toBe(true);
  });

  it('returns true when white king is attacked by a black knight', () => {
    board[7][4] = { type: 'king', color: 'white' };
    board[5][3] = { type: 'knight', color: 'black' };
    expect(isKingInCheck(board, 'white')).toBe(true);
  });

  it('returns true when white king is attacked by another black knight offset', () => {
    board[7][4] = { type: 'king', color: 'white' };
    board[5][5] = { type: 'knight', color: 'black' };
    expect(isKingInCheck(board, 'white')).toBe(true);
  });

  it('returns false when a black knight is not in attack range of the white king', () => {
    board[7][4] = { type: 'king', color: 'white' };
    board[4][4] = { type: 'knight', color: 'black' };
    expect(isKingInCheck(board, 'white')).toBe(false);
  });

  it('returns true when white king is attacked by a black pawn from the correct direction', () => {
    // White king at row 4, col 4; black pawn attacks from row 3, col 3 or row 3, col 5
    board[4][4] = { type: 'king', color: 'white' };
    board[3][3] = { type: 'pawn', color: 'black' };
    expect(isKingInCheck(board, 'white')).toBe(true);
  });

  it('returns true when white king is attacked by a black pawn from the other diagonal', () => {
    board[4][4] = { type: 'king', color: 'white' };
    board[3][5] = { type: 'pawn', color: 'black' };
    expect(isKingInCheck(board, 'white')).toBe(true);
  });

  it('returns false when a black pawn is behind the white king (no attack)', () => {
    // Black pawn below the white king cannot attack upward in the white perspective
    board[4][4] = { type: 'king', color: 'white' };
    board[5][3] = { type: 'pawn', color: 'black' };
    // Note: a black pawn at row 5 col 3 attacks row 6 col 2 and row 6 col 4 — not row 4 col 4
    expect(isKingInCheck(board, 'white')).toBe(false);
  });

  it('returns true when black king is attacked by a white rook', () => {
    board[0][4] = { type: 'king', color: 'black' };
    board[0][0] = { type: 'rook', color: 'white' };
    expect(isKingInCheck(board, 'black')).toBe(true);
  });

  it('returns true when black king is attacked by a white bishop', () => {
    board[0][4] = { type: 'king', color: 'black' };
    board[3][7] = { type: 'bishop', color: 'white' };
    expect(isKingInCheck(board, 'black')).toBe(true);
  });

  it('returns true when black king is attacked by a white pawn from the correct direction', () => {
    // White pawn at row 5 attacks row 4 col 3 and row 4 col 5
    board[4][4] = { type: 'king', color: 'black' };
    board[5][3] = { type: 'pawn', color: 'white' };
    expect(isKingInCheck(board, 'black')).toBe(true);
  });

  it('returns false when black king is not under attack from any piece', () => {
    board[0][4] = { type: 'king', color: 'black' };
    board[7][4] = { type: 'king', color: 'white' };
    board[7][0] = { type: 'rook', color: 'white' };
    board[7][7] = { type: 'rook', color: 'white' };
    expect(isKingInCheck(board, 'black')).toBe(false);
  });

  it('returns true when white king is attacked by an enemy king adjacently', () => {
    board[4][4] = { type: 'king', color: 'white' };
    board[4][5] = { type: 'king', color: 'black' };
    expect(isKingInCheck(board, 'white')).toBe(true);
  });

  it('returns false when kings are two squares apart (not adjacent)', () => {
    board[4][4] = { type: 'king', color: 'white' };
    board[4][6] = { type: 'king', color: 'black' };
    // King only attacks adjacent squares; two squares apart is not check
    expect(isKingInCheck(board, 'white')).toBe(false);
  });

  it('returns true when white king is in check from multiple pieces (double check)', () => {
    board[4][4] = { type: 'king', color: 'white' };
    board[4][0] = { type: 'rook', color: 'black' };
    board[0][4] = { type: 'rook', color: 'black' };
    expect(isKingInCheck(board, 'white')).toBe(true);
  });

  it('returns false when the white king is in a corner with no attackers', () => {
    board[7][7] = { type: 'king', color: 'white' };
    expect(isKingInCheck(board, 'white')).toBe(false);
  });

  it('returns true when white king in a corner is attacked by a rook', () => {
    board[7][7] = { type: 'king', color: 'white' };
    board[7][0] = { type: 'rook', color: 'black' };
    expect(isKingInCheck(board, 'white')).toBe(true);
  });

  it('returns true when white king in a corner is attacked by a bishop', () => {
    board[7][7] = { type: 'king', color: 'white' };
    board[4][4] = { type: 'bishop', color: 'black' };
    expect(isKingInCheck(board, 'white')).toBe(true);
  });

  it('returns false when white king is not attacked with many pieces on the board', () => {
    board[7][4] = { type: 'king', color: 'white' };
    board[0][4] = { type: 'king', color: 'black' };
    board[1][0] = { type: 'rook', color: 'black' };
    board[2][7] = { type: 'bishop', color: 'black' };
    board[3][3] = { type: 'knight', color: 'black' };
    board[6][4] = { type: 'pawn', color: 'white' };
    // Rook at 1,0 is blocked from row 7; bishop at 2,7 not on diagonal to 7,4; knight at 3,3 doesn't attack 7,4
    expect(isKingInCheck(board, 'white')).toBe(false);
  });

  it('returns true when a black queen attacks the white king along the column', () => {
    board[7][3] = { type: 'king', color: 'white' };
    board[2][3] = { type: 'queen', color: 'black' };
    expect(isKingInCheck(board, 'white')).toBe(true);
  });

  it('returns false when an enemy piece is not in an attack line to the king', () => {
    board[7][4] = { type: 'king', color: 'white' };
    board[5][5] = { type: 'rook', color: 'black' };
    // Rook at 5,5 is not on the same row (7) or column (4) as the king
    expect(isKingInCheck(board, 'white')).toBe(false);
  });
});