// bloom-deps:
import {
  BoardState,
  CastlingRights,
  Color,
  GameState,
  GameStatus,
  Move,
  Piece,
  PieceType,
  Position,
} from './types';

export function createInitialBoard(): BoardState {
  const board: BoardState = Array.from({ length: 8 }, () =>
    Array.from({ length: 8 }, () => null)
  );

  // Row 0: Black major pieces (rank 8)
  const blackMajorPieces: PieceType[] = [
    PieceType.Rook,
    PieceType.Knight,
    PieceType.Bishop,
    PieceType.Queen,
    PieceType.King,
    PieceType.Bishop,
    PieceType.Knight,
    PieceType.Rook,
  ];

  for (let col = 0; col < 8; col++) {
    board[0][col] = { type: blackMajorPieces[col], color: Color.Black };
  }

  // Row 1: Black pawns (rank 7)
  for (let col = 0; col < 8; col++) {
    board[1][col] = { type: PieceType.Pawn, color: Color.Black };
  }

  // Rows 2-5: empty
  for (let row = 2; row <= 5; row++) {
    for (let col = 0; col < 8; col++) {
      board[row][col] = null;
    }
  }

  // Row 6: White pawns (rank 2)
  for (let col = 0; col < 8; col++) {
    board[6][col] = { type: PieceType.Pawn, color: Color.White };
  }

  // Row 7: White major pieces (rank 1)
  const whiteMajorPieces: PieceType[] = [
    PieceType.Rook,
    PieceType.Knight,
    PieceType.Bishop,
    PieceType.Queen,
    PieceType.King,
    PieceType.Bishop,
    PieceType.Knight,
    PieceType.Rook,
  ];

  for (let col = 0; col < 8; col++) {
    board[7][col] = { type: whiteMajorPieces[col], color: Color.White };
  }

  return board;
}

export function createInitialGameState(): GameState {
  const board = createInitialBoard();

  const castlingRights: CastlingRights = {
    whiteKingside: true,
    whiteQueenside: true,
    blackKingside: true,
    blackQueenside: true,
  };

  const gameState: GameState = {
    board,
    turn: Color.White,
    moveHistory: [],
    capturedPieces: [],
    castlingRights,
    enPassantTarget: null,
    halfMoveClock: 0,
    fullMoveNumber: 1,
    status: GameStatus.Active,
  };

  return gameState;
}

export function cloneBoard(board: BoardState): BoardState {
  if (!Array.isArray(board)) {
    throw new TypeError('board must be an array');
  }

  return board.map((row) => {
    if (!Array.isArray(row)) {
      throw new TypeError('Each row in board must be an array');
    }
    return row.map((cell) => {
      if (cell === null) {
        return null;
      }
      if (typeof cell !== 'object') {
        throw new TypeError('Each cell must be a Piece object or null');
      }
      return { ...cell };
    });
  });
}

export function cloneGameState(state: GameState): GameState {
  if (typeof state !== 'object' || state === null) {
    throw new TypeError('state must be a GameState object');
  }

  const clonedBoard = cloneBoard(state.board);

  const clonedMoveHistory: Move[] = state.moveHistory.map((move) => {
    if (typeof move !== 'object' || move === null) {
      throw new TypeError('Each move in moveHistory must be a Move object');
    }
    const clonedMove: Move = {
      from: { ...move.from },
      to: { ...move.to },
      piece: { ...move.piece },
    };
    if (move.captured !== undefined) {
      clonedMove.captured = { ...move.captured };
    }
    if (move.isEnPassant !== undefined) {
      clonedMove.isEnPassant = move.isEnPassant;
    }
    if (move.isCastling !== undefined) {
      clonedMove.isCastling = move.isCastling;
    }
    if (move.castlingSide !== undefined) {
      clonedMove.castlingSide = move.castlingSide;
    }
    if (move.isPromotion !== undefined) {
      clonedMove.isPromotion = move.isPromotion;
    }
    if (move.promotionPiece !== undefined) {
      clonedMove.promotionPiece = move.promotionPiece;
    }
    if (move.isDoublePawnPush !== undefined) {
      clonedMove.isDoublePawnPush = move.isDoublePawnPush;
    }
    return clonedMove;
  });

  const clonedCapturedPieces: Piece[] = state.capturedPieces.map((piece) => {
    if (typeof piece !== 'object' || piece === null) {
      throw new TypeError('Each captured piece must be a Piece object');
    }
    return { ...piece };
  });

  const clonedCastlingRights: CastlingRights = { ...state.castlingRights };

  const clonedEnPassantTarget: Position | null =
    state.enPassantTarget !== null
      ? { ...state.enPassantTarget }
      : null;

  return {
    board: clonedBoard,
    turn: state.turn,
    moveHistory: clonedMoveHistory,
    capturedPieces: clonedCapturedPieces,
    castlingRights: clonedCastlingRights,
    enPassantTarget: clonedEnPassantTarget,
    halfMoveClock: state.halfMoveClock,
    fullMoveNumber: state.fullMoveNumber,
    status: state.status,
  };
}