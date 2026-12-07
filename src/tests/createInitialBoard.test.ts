// bloom-deps: vitest@^1
import { describe, it, expect } from 'vitest';
import { createInitialBoard } from '../board/createInitialBoard';
import type { Piece } from '../types';

describe('createInitialBoard', () => {
  it('returns an 8x8 board', () => {
    const board = createInitialBoard();
    expect(board).toHaveLength(8);
    for (let row = 0; row < 8; row++) {
      expect(board[row]).toHaveLength(8);
    }
  });

  it('board[0][0] is black rook', () => {
    const board = createInitialBoard();
    const piece = board[0][0];
    expect(piece).not.toBeNull();
    expect((piece as Piece).type).toBe('rook');
    expect((piece as Piece).color).toBe('black');
  });

  it('board[0][1] is black knight', () => {
    const board = createInitialBoard();
    const piece = board[0][1];
    expect(piece).not.toBeNull();
    expect((piece as Piece).type).toBe('knight');
    expect((piece as Piece).color).toBe('black');
  });

  it('board[0][2] is black bishop', () => {
    const board = createInitialBoard();
    const piece = board[0][2];
    expect(piece).not.toBeNull();
    expect((piece as Piece).type).toBe('bishop');
    expect((piece as Piece).color).toBe('black');
  });

  it('board[0][3] is black queen', () => {
    const board = createInitialBoard();
    const piece = board[0][3];
    expect(piece).not.toBeNull();
    expect((piece as Piece).type).toBe('queen');
    expect((piece as Piece).color).toBe('black');
  });

  it('board[0][4] is black king', () => {
    const board = createInitialBoard();
    const piece = board[0][4];
    expect(piece).not.toBeNull();
    expect((piece as Piece).type).toBe('king');
    expect((piece as Piece).color).toBe('black');
  });

  it('board[0][5] is black bishop', () => {
    const board = createInitialBoard();
    const piece = board[0][5];
    expect(piece).not.toBeNull();
    expect((piece as Piece).type).toBe('bishop');
    expect((piece as Piece).color).toBe('black');
  });

  it('board[0][6] is black knight', () => {
    const board = createInitialBoard();
    const piece = board[0][6];
    expect(piece).not.toBeNull();
    expect((piece as Piece).type).toBe('knight');
    expect((piece as Piece).color).toBe('black');
  });

  it('board[0][7] is black rook', () => {
    const board = createInitialBoard();
    const piece = board[0][7];
    expect(piece).not.toBeNull();
    expect((piece as Piece).type).toBe('rook');
    expect((piece as Piece).color).toBe('black');
  });

  it('board[1][*] are all black pawns', () => {
    const board = createInitialBoard();
    for (let col = 0; col < 8; col++) {
      const piece = board[1][col];
      expect(piece).not.toBeNull();
      expect((piece as Piece).type).toBe('pawn');
      expect((piece as Piece).color).toBe('black');
    }
  });

  it('rows 2-5 are all null', () => {
    const board = createInitialBoard();
    for (let row = 2; row <= 5; row++) {
      for (let col = 0; col < 8; col++) {
        expect(board[row][col]).toBeNull();
      }
    }
  });

  it('board[6][*] are all white pawns', () => {
    const board = createInitialBoard();
    for (let col = 0; col < 8; col++) {
      const piece = board[6][col];
      expect(piece).not.toBeNull();
      expect((piece as Piece).type).toBe('pawn');
      expect((piece as Piece).color).toBe('white');
    }
  });

  it('board[7][0] is white rook', () => {
    const board = createInitialBoard();
    const piece = board[7][0];
    expect(piece).not.toBeNull();
    expect((piece as Piece).type).toBe('rook');
    expect((piece as Piece).color).toBe('white');
  });

  it('board[7][1] is white knight', () => {
    const board = createInitialBoard();
    const piece = board[7][1];
    expect(piece).not.toBeNull();
    expect((piece as Piece).type).toBe('knight');
    expect((piece as Piece).color).toBe('white');
  });

  it('board[7][2] is white bishop', () => {
    const board = createInitialBoard();
    const piece = board[7][2];
    expect(piece).not.toBeNull();
    expect((piece as Piece).type).toBe('bishop');
    expect((piece as Piece).color).toBe('white');
  });

  it('board[7][3] is white queen', () => {
    const board = createInitialBoard();
    const piece = board[7][3];
    expect(piece).not.toBeNull();
    expect((piece as Piece).type).toBe('queen');
    expect((piece as Piece).color).toBe('white');
  });

  it('board[7][4] is white king', () => {
    const board = createInitialBoard();
    const piece = board[7][4];
    expect(piece).not.toBeNull();
    expect((piece as Piece).type).toBe('king');
    expect((piece as Piece).color).toBe('white');
  });

  it('board[7][5] is white bishop', () => {
    const board = createInitialBoard();
    const piece = board[7][5];
    expect(piece).not.toBeNull();
    expect((piece as Piece).type).toBe('bishop');
    expect((piece as Piece).color).toBe('white');
  });

  it('board[7][6] is white knight', () => {
    const board = createInitialBoard();
    const piece = board[7][6];
    expect(piece).not.toBeNull();
    expect((piece as Piece).type).toBe('knight');
    expect((piece as Piece).color).toBe('white');
  });

  it('board[7][7] is white rook', () => {
    const board = createInitialBoard();
    const piece = board[7][7];
    expect(piece).not.toBeNull();
    expect((piece as Piece).type).toBe('rook');
    expect((piece as Piece).color).toBe('white');
  });

  it('total pieces on board is 32', () => {
    const board = createInitialBoard();
    let count = 0;
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        if (board[row][col] !== null) {
          count++;
        }
      }
    }
    expect(count).toBe(32);
  });

  it('exactly 16 white pieces on board', () => {
    const board = createInitialBoard();
    let count = 0;
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = board[row][col];
        if (piece !== null && piece.color === 'white') {
          count++;
        }
      }
    }
    expect(count).toBe(16);
  });

  it('exactly 16 black pieces on board', () => {
    const board = createInitialBoard();
    let count = 0;
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = board[row][col];
        if (piece !== null && piece.color === 'black') {
          count++;
        }
      }
    }
    expect(count).toBe(16);
  });

  it('each side has exactly 8 pawns', () => {
    const board = createInitialBoard();
    let whitePawns = 0;
    let blackPawns = 0;
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = board[row][col];
        if (piece !== null && piece.type === 'pawn') {
          if (piece.color === 'white') whitePawns++;
          else blackPawns++;
        }
      }
    }
    expect(whitePawns).toBe(8);
    expect(blackPawns).toBe(8);
  });

  it('each side has exactly 2 rooks', () => {
    const board = createInitialBoard();
    let whiteRooks = 0;
    let blackRooks = 0;
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = board[row][col];
        if (piece !== null && piece.type === 'rook') {
          if (piece.color === 'white') whiteRooks++;
          else blackRooks++;
        }
      }
    }
    expect(whiteRooks).toBe(2);
    expect(blackRooks).toBe(2);
  });

  it('each side has exactly 2 knights', () => {
    const board = createInitialBoard();
    let whiteKnights = 0;
    let blackKnights = 0;
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = board[row][col];
        if (piece !== null && piece.type === 'knight') {
          if (piece.color === 'white') whiteKnights++;
          else blackKnights++;
        }
      }
    }
    expect(whiteKnights).toBe(2);
    expect(blackKnights).toBe(2);
  });

  it('each side has exactly 2 bishops', () => {
    const board = createInitialBoard();
    let whiteBishops = 0;
    let blackBishops = 0;
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = board[row][col];
        if (piece !== null && piece.type === 'bishop') {
          if (piece.color === 'white') whiteBishops++;
          else blackBishops++;
        }
      }
    }
    expect(whiteBishops).toBe(2);
    expect(blackBishops).toBe(2);
  });

  it('each side has exactly 1 queen', () => {
    const board = createInitialBoard();
    let whiteQueens = 0;
    let blackQueens = 0;
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = board[row][col];
        if (piece !== null && piece.type === 'queen') {
          if (piece.color === 'white') whiteQueens++;
          else blackQueens++;
        }
      }
    }
    expect(whiteQueens).toBe(1);
    expect(blackQueens).toBe(1);
  });

  it('each side has exactly 1 king', () => {
    const board = createInitialBoard();
    let whiteKings = 0;
    let blackKings = 0;
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = board[row][col];
        if (piece !== null && piece.type === 'king') {
          if (piece.color === 'white') whiteKings++;
          else blackKings++;
        }
      }
    }
    expect(whiteKings).toBe(1);
    expect(blackKings).toBe(1);
  });
});