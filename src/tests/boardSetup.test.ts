// bloom-deps: vitest@^1

import { describe, it, expect } from 'vitest';
import { createInitialBoard, createInitialGameState } from '../boardSetup';
import {
  type Board,
  type Piece,
  type GameState,
  type CastlingRights,
  GameStatus,
} from '../types';

describe('createInitialBoard', () => {
  it('should place exactly 32 pieces on the board', () => {
    const board: Board = createInitialBoard();
    let pieceCount = 0;
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        if (board[row][col] !== null) {
          pieceCount++;
        }
      }
    }
    expect(pieceCount).toBe(32);
  });

  it('should create an 8x8 board', () => {
    const board: Board = createInitialBoard();
    expect(board.length).toBe(8);
    for (let row = 0; row < 8; row++) {
      expect(board[row].length).toBe(8);
    }
  });

  it('should have empty squares in rows 2 through 5', () => {
    const board: Board = createInitialBoard();
    for (let row = 2; row <= 5; row++) {
      for (let col = 0; col < 8; col++) {
        expect(board[row][col]).toBeNull();
      }
    }
  });

  it('should place Black pieces in rows 0 and 1', () => {
    const board: Board = createInitialBoard();
    for (let col = 0; col < 8; col++) {
      const piece0 = board[0][col] as Piece;
      const piece1 = board[1][col] as Piece;
      expect(piece0).not.toBeNull();
      expect(piece1).not.toBeNull();
      expect(piece0.color).toBe('black');
      expect(piece1.color).toBe('black');
    }
  });

  it('should place White pieces in rows 6 and 7', () => {
    const board: Board = createInitialBoard();
    for (let col = 0; col < 8; col++) {
      const piece6 = board[6][col] as Piece;
      const piece7 = board[7][col] as Piece;
      expect(piece6).not.toBeNull();
      expect(piece7).not.toBeNull();
      expect(piece6.color).toBe('white');
      expect(piece7.color).toBe('white');
    }
  });

  it('should place Black pawns on row 1', () => {
    const board: Board = createInitialBoard();
    for (let col = 0; col < 8; col++) {
      const piece = board[1][col] as Piece;
      expect(piece).not.toBeNull();
      expect(piece.type).toBe('pawn');
      expect(piece.color).toBe('black');
    }
  });

  it('should place White pawns on row 6', () => {
    const board: Board = createInitialBoard();
    for (let col = 0; col < 8; col++) {
      const piece = board[6][col] as Piece;
      expect(piece).not.toBeNull();
      expect(piece.type).toBe('pawn');
      expect(piece.color).toBe('white');
    }
  });

  it('should place Black King at row 0, col 4', () => {
    const board: Board = createInitialBoard();
    const piece = board[0][4] as Piece;
    expect(piece).not.toBeNull();
    expect(piece.type).toBe('king');
    expect(piece.color).toBe('black');
  });

  it('should place Black Queen at row 0, col 3', () => {
    const board: Board = createInitialBoard();
    const piece = board[0][3] as Piece;
    expect(piece).not.toBeNull();
    expect(piece.type).toBe('queen');
    expect(piece.color).toBe('black');
  });

  it('should place White King at row 7, col 4', () => {
    const board: Board = createInitialBoard();
    const piece = board[7][4] as Piece;
    expect(piece).not.toBeNull();
    expect(piece.type).toBe('king');
    expect(piece.color).toBe('white');
  });

  it('should place White Queen at row 7, col 3', () => {
    const board: Board = createInitialBoard();
    const piece = board[7][3] as Piece;
    expect(piece).not.toBeNull();
    expect(piece.type).toBe('queen');
    expect(piece.color).toBe('white');
  });

  it('should place White Pawn at row 6, col 0', () => {
    const board: Board = createInitialBoard();
    const piece = board[6][0] as Piece;
    expect(piece).not.toBeNull();
    expect(piece.type).toBe('pawn');
    expect(piece.color).toBe('white');
  });

  it('should place Black rooks at row 0 cols 0 and 7', () => {
    const board: Board = createInitialBoard();
    const leftRook = board[0][0] as Piece;
    const rightRook = board[0][7] as Piece;
    expect(leftRook).not.toBeNull();
    expect(leftRook.type).toBe('rook');
    expect(leftRook.color).toBe('black');
    expect(rightRook).not.toBeNull();
    expect(rightRook.type).toBe('rook');
    expect(rightRook.color).toBe('black');
  });

  it('should place White rooks at row 7 cols 0 and 7', () => {
    const board: Board = createInitialBoard();
    const leftRook = board[7][0] as Piece;
    const rightRook = board[7][7] as Piece;
    expect(leftRook).not.toBeNull();
    expect(leftRook.type).toBe('rook');
    expect(leftRook.color).toBe('white');
    expect(rightRook).not.toBeNull();
    expect(rightRook.type).toBe('rook');
    expect(rightRook.color).toBe('white');
  });

  it('should place Black knights at row 0 cols 1 and 6', () => {
    const board: Board = createInitialBoard();
    const leftKnight = board[0][1] as Piece;
    const rightKnight = board[0][6] as Piece;
    expect(leftKnight).not.toBeNull();
    expect(leftKnight.type).toBe('knight');
    expect(leftKnight.color).toBe('black');
    expect(rightKnight).not.toBeNull();
    expect(rightKnight.type).toBe('knight');
    expect(rightKnight.color).toBe('black');
  });

  it('should place White knights at row 7 cols 1 and 6', () => {
    const board: Board = createInitialBoard();
    const leftKnight = board[7][1] as Piece;
    const rightKnight = board[7][6] as Piece;
    expect(leftKnight).not.toBeNull();
    expect(leftKnight.type).toBe('knight');
    expect(leftKnight.color).toBe('white');
    expect(rightKnight).not.toBeNull();
    expect(rightKnight.type).toBe('knight');
    expect(rightKnight.color).toBe('white');
  });

  it('should place Black bishops at row 0 cols 2 and 5', () => {
    const board: Board = createInitialBoard();
    const leftBishop = board[0][2] as Piece;
    const rightBishop = board[0][5] as Piece;
    expect(leftBishop).not.toBeNull();
    expect(leftBishop.type).toBe('bishop');
    expect(leftBishop.color).toBe('black');
    expect(rightBishop).not.toBeNull();
    expect(rightBishop.type).toBe('bishop');
    expect(rightBishop.color).toBe('black');
  });

  it('should place White bishops at row 7 cols 2 and 5', () => {
    const board: Board = createInitialBoard();
    const leftBishop = board[7][2] as Piece;
    const rightBishop = board[7][5] as Piece;
    expect(leftBishop).not.toBeNull();
    expect(leftBishop.type).toBe('bishop');
    expect(leftBishop.color).toBe('white');
    expect(rightBishop).not.toBeNull();
    expect(rightBishop.type).toBe('bishop');
    expect(rightBishop.color).toBe('white');
  });

  it('should place exactly 16 Black pieces', () => {
    const board: Board = createInitialBoard();
    let blackCount = 0;
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = board[row][col];
        if (piece !== null && piece.color === 'black') {
          blackCount++;
        }
      }
    }
    expect(blackCount).toBe(16);
  });

  it('should place exactly 16 White pieces', () => {
    const board: Board = createInitialBoard();
    let whiteCount = 0;
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = board[row][col];
        if (piece !== null && piece.color === 'white') {
          whiteCount++;
        }
      }
    }
    expect(whiteCount).toBe(16);
  });

  it('should place exactly 8 Black pawns and 8 White pawns', () => {
    const board: Board = createInitialBoard();
    let blackPawns = 0;
    let whitePawns = 0;
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = board[row][col];
        if (piece !== null && piece.type === 'pawn') {
          if (piece.color === 'black') blackPawns++;
          else whitePawns++;
        }
      }
    }
    expect(blackPawns).toBe(8);
    expect(whitePawns).toBe(8);
  });

  it('should place exactly 2 Black rooks and 2 White rooks', () => {
    const board: Board = createInitialBoard();
    let blackRooks = 0;
    let whiteRooks = 0;
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = board[row][col];
        if (piece !== null && piece.type === 'rook') {
          if (piece.color === 'black') blackRooks++;
          else whiteRooks++;
        }
      }
    }
    expect(blackRooks).toBe(2);
    expect(whiteRooks).toBe(2);
  });

  it('should place exactly 2 Black knights and 2 White knights', () => {
    const board: Board = createInitialBoard();
    let blackKnights = 0;
    let whiteKnights = 0;
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = board[row][col];
        if (piece !== null && piece.type === 'knight') {
          if (piece.color === 'black') blackKnights++;
          else whiteKnights++;
        }
      }
    }
    expect(blackKnights).toBe(2);
    expect(whiteKnights).toBe(2);
  });

  it('should place exactly 2 Black bishops and 2 White bishops', () => {
    const board: Board = createInitialBoard();
    let blackBishops = 0;
    let whiteBishops = 0;
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = board[row][col];
        if (piece !== null && piece.type === 'bishop') {
          if (piece.color === 'black') blackBishops++;
          else whiteBishops++;
        }
      }
    }
    expect(blackBishops).toBe(2);
    expect(whiteBishops).toBe(2);
  });

  it('should place exactly 1 Black queen and 1 White queen', () => {
    const board: Board = createInitialBoard();
    let blackQueens = 0;
    let whiteQueens = 0;
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = board[row][col];
        if (piece !== null && piece.type === 'queen') {
          if (piece.color === 'black') blackQueens++;
          else whiteQueens++;
        }
      }
    }
    expect(blackQueens).toBe(1);
    expect(whiteQueens).toBe(1);
  });

  it('should place exactly 1 Black king and 1 White king', () => {
    const board: Board = createInitialBoard();
    let blackKings = 0;
    let whiteKings = 0;
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = board[row][col];
        if (piece !== null && piece.type === 'king') {
          if (piece.color === 'black') blackKings++;
          else whiteKings++;
        }
      }
    }
    expect(blackKings).toBe(1);
    expect(whiteKings).toBe(1);
  });
});

describe('createInitialGameState', () => {
  it('should return a GameState object', () => {
    const state: GameState = createInitialGameState();
    expect(state).toBeDefined();
    expect(typeof state).toBe('object');
  });

  it('should set currentTurn to white', () => {
    const { currentTurn }: GameState = createInitialGameState();
    expect(currentTurn).toBe('white');
  });

  it('should set status to Active', () => {
    const { status }: GameState = createInitialGameState();
    expect(status).toBe(GameStatus.Active);
  });

  it('should set enPassantTarget to null', () => {
    const { enPassantTarget }: GameState = createInitialGameState();
    expect(enPassantTarget).toBeNull();
  });

  it('should initialize moveHistory as empty array', () => {
    const { moveHistory }: GameState = createInitialGameState();
    expect(Array.isArray(moveHistory)).toBe(true);
    expect(moveHistory.length).toBe(0);
  });

  it('should set all castling rights to true', () => {
    const { castlingRights }: GameState = createInitialGameState();
    const { whiteKingside, whiteQueenside, blackKingside, blackQueenside }: CastlingRights = castlingRights;
    expect(whiteKingside).toBe(true);
    expect(whiteQueenside).toBe(true);
    expect(blackKingside).toBe(true);
    expect(blackQueenside).toBe(true);
  });

  it('should include a valid board with 32 pieces', () => {
    const { board }: GameState = createInitialGameState();
    let pieceCount = 0;
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        if (board[row][col] !== null) {
          pieceCount++;
        }
      }
    }
    expect(pieceCount).toBe(32);
  });

  it('should have board with Black King at row 0 col 4', () => {
    const { board }: GameState = createInitialGameState();
    const piece = board[0][4] as Piece;
    expect(piece).not.toBeNull();
    expect(piece.type).toBe('king');
    expect(piece.color).toBe('black');
  });

  it('should have board with White King at row 7 col 4', () => {
    const { board }: GameState = createInitialGameState();
    const piece = board[7][4] as Piece;
    expect(piece).not.toBeNull();
    expect(piece.type).toBe('king');
    expect(piece.color).toBe('white');
  });

  it('should have board with White Pawn at row 6 col 0', () => {
    const { board }: GameState = createInitialGameState();
    const piece = board[6][0] as Piece;
    expect(piece).not.toBeNull();
    expect(piece.type).toBe('pawn');
    expect(piece.color).toBe('white');
  });

  it('should have empty squares in rows 2 through 5', () => {
    const { board }: GameState = createInitialGameState();
    for (let row = 2; row <= 5; row++) {
      for (let col = 0; col < 8; col++) {
        expect(board[row][col]).toBeNull();
      }
    }
  });

  it('should have castlingRights with all four properties', () => {
    const { castlingRights }: GameState = createInitialGameState();
    expect(castlingRights).toHaveProperty('whiteKingside');
    expect(castlingRights).toHaveProperty('whiteQueenside');
    expect(castlingRights).toHaveProperty('blackKingside');
    expect(castlingRights).toHaveProperty('blackQueenside');
  });
});