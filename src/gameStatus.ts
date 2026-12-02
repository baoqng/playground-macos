// bloom-deps:
import {
  GameState,
  GameStatus,
  PieceColor,
  PieceType,
  Board,
  Piece,
} from './types';
import { getAllLegalMoves } from './legalMoveFilter';
import { isKingInCheck } from './legalMoveFilter';

export interface GameStatusResult {
  status: GameStatus;
  reason: string;
}

function hasInsufficientMaterial(board: Board): boolean {
  const pieces: Piece[] = [];

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const square = board[row][col];
      if (square !== null) {
        pieces.push(square);
      }
    }
  }

  // King vs King
  if (pieces.length === 2) {
    return true;
  }

  // King and Bishop vs King, or King and Knight vs King
  if (pieces.length === 3) {
    const nonKings = pieces.filter(p => p.type !== PieceType.King);
    if (nonKings.length === 1) {
      const piece = nonKings[0];
      if (piece.type === PieceType.Bishop || piece.type === PieceType.Knight) {
        return true;
      }
    }
  }

  // King and Bishop vs King and Bishop (same color bishops)
  if (pieces.length === 4) {
    const whitePieces = pieces.filter(p => p.color === PieceColor.White);
    const blackPieces = pieces.filter(p => p.color === PieceColor.Black);

    if (whitePieces.length === 2 && blackPieces.length === 2) {
      const whiteNonKing = whitePieces.find(p => p.type !== PieceType.King);
      const blackNonKing = blackPieces.find(p => p.type !== PieceType.King);

      if (
        whiteNonKing &&
        blackNonKing &&
        whiteNonKing.type === PieceType.Bishop &&
        blackNonKing.type === PieceType.Bishop
      ) {
        // Find positions of bishops to check if same color squares
        let whiteBishopPos: { row: number; col: number } | null = null;
        let blackBishopPos: { row: number; col: number } | null = null;

        for (let row = 0; row < 8; row++) {
          for (let col = 0; col < 8; col++) {
            const square = board[row][col];
            if (square !== null && square.type === PieceType.Bishop) {
              if (square.color === PieceColor.White) {
                whiteBishopPos = { row, col };
              } else {
                blackBishopPos = { row, col };
              }
            }
          }
        }

        if (whiteBishopPos !== null && blackBishopPos !== null) {
          const whiteBishopSquareColor = (whiteBishopPos.row + whiteBishopPos.col) % 2;
          const blackBishopSquareColor = (blackBishopPos.row + blackBishopPos.col) % 2;
          if (whiteBishopSquareColor === blackBishopSquareColor) {
            return true;
          }
        }
      }
    }
  }

  return false;
}

function checkThreefoldRepetition(positionHistory: string[]): boolean {
  const counts = new Map<string, number>();
  for (const pos of positionHistory) {
    const count = (counts.get(pos) ?? 0) + 1;
    counts.set(pos, count);
    if (count >= 3) {
      return true;
    }
  }
  return false;
}

export function detectGameStatus(gameState: GameState): GameStatusResult {
  if (gameState === null || gameState === undefined) {
    throw new TypeError('gameState must be a valid GameState object');
  }

  if (typeof gameState !== 'object') {
    throw new TypeError('gameState must be a valid GameState object');
  }

  if (!gameState.board || !Array.isArray(gameState.board)) {
    throw new TypeError('gameState.board must be a valid Board');
  }

  if (!gameState.currentTurn) {
    throw new TypeError('gameState.currentTurn must be a valid PieceColor');
  }

  const { board, currentTurn, halfMoveClock, positionHistory } = gameState;

  // Check fifty-move rule (100 half-moves = 50 full moves)
  const maxTotal = 1000;
  const fiftyMoveThreshold = 100;
  if (halfMoveClock >= fiftyMoveThreshold && halfMoveClock <= maxTotal) {
    return {
      status: GameStatus.DrawFiftyMoveRule,
      reason: `Draw by fifty-move rule: ${halfMoveClock} half-moves without a pawn move or capture`,
    };
  }

  // Check insufficient material
  if (hasInsufficientMaterial(board)) {
    return {
      status: GameStatus.DrawInsufficientMaterial,
      reason: 'Draw by insufficient material: neither side has enough pieces to deliver checkmate',
    };
  }

  // Check threefold repetition
  if (positionHistory && positionHistory.length > 0 && checkThreefoldRepetition(positionHistory)) {
    return {
      status: GameStatus.DrawThreefoldRepetition,
      reason: 'Draw by threefold repetition: the same position has occurred three times',
    };
  }

  // Get all legal moves for the current player
  let legalMoves: ReturnType<typeof getAllLegalMoves>;
  try {
    legalMoves = getAllLegalMoves(gameState, currentTurn);
  } catch (err) {
    throw new Error(`Failed to compute legal moves: ${err instanceof Error ? err.message : String(err)}`);
  }

  const hasLegalMoves = legalMoves.length > 0;

  // Check if king is in check
  let inCheck: boolean;
  try {
    inCheck = isKingInCheck(board, currentTurn);
  } catch (err) {
    throw new Error(`Failed to determine check status: ${err instanceof Error ? err.message : String(err)}`);
  }

  if (!hasLegalMoves) {
    if (inCheck) {
      const winner = currentTurn === PieceColor.White ? 'Black' : 'White';
      return {
        status: GameStatus.Checkmate,
        reason: `Checkmate: ${winner} wins — ${currentTurn} king is in check with no legal moves`,
      };
    } else {
      return {
        status: GameStatus.Stalemate,
        reason: `Stalemate: ${currentTurn} has no legal moves but is not in check`,
      };
    }
  }

  if (inCheck) {
    return {
      status: GameStatus.Check,
      reason: `${currentTurn} king is in check`,
    };
  }

  return {
    status: GameStatus.Active,
    reason: 'Game is in progress',
  };
}