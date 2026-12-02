// bloom-deps:

import {
  Board,
  GameState,
  Move,
  MoveType,
  Piece,
  PieceColor,
  PieceType,
  Position,
  Square,
} from './types';
import { cloneBoard, getPieceAt, isInBounds, setPieceAt } from './board';
import { getRawMoves } from './moveGeneration';

function isSquareAttacked(board: Board, pos: Position, byColor: PieceColor): boolean {
  // Special-case pawn diagonal attacks
  const pawnDirection = byColor === PieceColor.WHITE ? 1 : -1;
  const pawnAttackRows = [pos.row + pawnDirection];
  const pawnAttackCols = [pos.col - 1, pos.col + 1];

  for (const attackRow of pawnAttackRows) {
    for (const attackCol of pawnAttackCols) {
      const attackPos: Position = { row: attackRow, col: attackCol };
      if (isInBounds(attackPos)) {
        const piece = getPieceAt(board, attackPos);
        if (piece && piece.type === PieceType.PAWN && piece.color === byColor) {
          return true;
        }
      }
    }
  }

  // Check all other piece types
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = getPieceAt(board, { row, col });
      if (!piece || piece.color !== byColor || piece.type === PieceType.PAWN) {
        continue;
      }

      const fromPos: Position = { row, col };
      const rawMoves = getRawMoves(board, fromPos);

      for (const move of rawMoves) {
        if (move.to.row === pos.row && move.to.col === pos.col) {
          return true;
        }
      }
    }
  }

  return false;
}

function wouldLeaveKingInCheck(
  board: Board,
  move: Move,
  kingColor: PieceColor
): boolean {
  const newBoard = cloneBoard(board);
  const movingPiece = getPieceAt(newBoard, move.from);

  if (!movingPiece) return false;

  setPieceAt(newBoard, move.to, movingPiece);
  setPieceAt(newBoard, move.from, null);

  if (move.type === MoveType.EN_PASSANT) {
    const capturedPawnRow = move.from.row;
    const capturedPawnCol = move.to.col;
    setPieceAt(newBoard, { row: capturedPawnRow, col: capturedPawnCol }, null);
  }

  // Find king position
  let kingPos: Position | null = null;
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = getPieceAt(newBoard, { row, col });
      if (piece && piece.type === PieceType.KING && piece.color === kingColor) {
        kingPos = { row, col };
        break;
      }
    }
    if (kingPos) break;
  }

  if (!kingPos) return false;

  const opponentColor =
    kingColor === PieceColor.WHITE ? PieceColor.BLACK : PieceColor.WHITE;
  return isSquareAttacked(newBoard, kingPos, opponentColor);
}

export function getEnPassantMoves(gameState: GameState, pos: Position): Move[] {
  if (!pos || pos.row === undefined || pos.col === undefined) {
    throw new TypeError('pos must be a valid Position object with row and col');
  }

  if (!gameState || !gameState.board) {
    throw new TypeError('gameState must be a valid GameState object');
  }

  const { board, moveHistory } = gameState;

  try {
    const piece = getPieceAt(board, pos);

    if (!piece) {
      return [];
    }

    if (piece.type !== PieceType.PAWN) {
      return [];
    }

    const moves: Move[] = [];

    // En passant is only possible after a double pawn push
    if (moveHistory.length === 0) {
      return [];
    }

    const lastMove = moveHistory[moveHistory.length - 1];

    if (lastMove.type !== MoveType.DOUBLE_PAWN) {
      return [];
    }

    // The last move must have been by the opponent
    const lastMovedPiece = getPieceAt(board, lastMove.to);
    if (!lastMovedPiece || lastMovedPiece.color === piece.color) {
      return [];
    }

    if (lastMovedPiece.type !== PieceType.PAWN) {
      return [];
    }

    // Check if the current pawn is on the correct row for en passant
    // White captures en passant from row 3 (0-indexed), Black from row 4
    const enPassantRow =
      piece.color === PieceColor.WHITE ? 3 : 4;

    if (pos.row !== enPassantRow) {
      return [];
    }

    // The last-moved pawn must be adjacent (same row, col ±1)
    const targetPawnPos = lastMove.to;
    if (
      targetPawnPos.row !== pos.row ||
      Math.abs(targetPawnPos.col - pos.col) !== 1
    ) {
      return [];
    }

    // The capture destination is behind the target pawn
    const captureRow =
      piece.color === PieceColor.WHITE ? pos.row - 1 : pos.row + 1;
    const captureCol = targetPawnPos.col;

    const toPos: Position = { row: captureRow, col: captureCol };

    if (!isInBounds(toPos)) {
      return [];
    }

    const capturedPiece: Piece = lastMovedPiece;

    const enPassantMove: Move = {
      from: { row: pos.row, col: pos.col },
      to: toPos,
      type: MoveType.EN_PASSANT,
      capturedPiece,
    };

    // Validate the move doesn't leave king in check
    if (!wouldLeaveKingInCheck(board, enPassantMove, piece.color)) {
      moves.push(enPassantMove);
    }

    return moves;
  } catch (error) {
    throw new Error(
      `getEnPassantMoves failed at pos (${pos.row}, ${pos.col}): ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  }
}

export function getCastlingMoves(gameState: GameState, pos: Position): Move[] {
  if (!pos || pos.row === undefined || pos.col === undefined) {
    throw new TypeError('pos must be a valid Position object with row and col');
  }

  if (!gameState || !gameState.board) {
    throw new TypeError('gameState must be a valid GameState object');
  }

  const {
    board,
    whiteKingMoved,
    blackKingMoved,
    whiteRookKingsideMoved,
    whiteRookQueensideMoved,
    blackRookKingsideMoved,
    blackRookQueensideMoved,
  } = gameState;

  try {
    const piece = getPieceAt(board, pos);

    if (!piece) {
      return [];
    }

    if (piece.type !== PieceType.KING) {
      return [];
    }

    const moves: Move[] = [];
    const color = piece.color;

    // Determine king row based on color
    // Black occupies rows 0-1, White occupies rows 6-7
    const kingRow = color === PieceColor.WHITE ? 7 : 0;
    const kingCol = 4;

    // King must be at its starting position
    if (pos.row !== kingRow || pos.col !== kingCol) {
      return [];
    }

    const kingMoved = color === PieceColor.WHITE ? whiteKingMoved : blackKingMoved;
    if (kingMoved) {
      return [];
    }

    const opponentColor =
      color === PieceColor.WHITE ? PieceColor.BLACK : PieceColor.WHITE;

    // King cannot castle while in check
    if (isSquareAttacked(board, pos, opponentColor)) {
      return [];
    }

    // Kingside castling
    const kingsideRookMoved =
      color === PieceColor.WHITE
        ? whiteRookKingsideMoved
        : blackRookKingsideMoved;

    if (!kingsideRookMoved) {
      const kingsideRookPos: Position = { row: kingRow, col: 7 };
      const rook = getPieceAt(board, kingsideRookPos);

      if (
        rook &&
        rook.type === PieceType.ROOK &&
        rook.color === color
      ) {
        // Check squares between king and rook are empty (cols 5, 6)
        const kingsideEmpty =
          getPieceAt(board, { row: kingRow, col: 5 }) === null &&
          getPieceAt(board, { row: kingRow, col: 6 }) === null;

        if (kingsideEmpty) {
          // Check that king doesn't pass through or land on attacked squares
          const passThroughPos1: Position = { row: kingRow, col: 5 };
          const passThroughPos2: Position = { row: kingRow, col: 6 };

          const kingsideSafe =
            !isSquareAttacked(board, passThroughPos1, opponentColor) &&
            !isSquareAttacked(board, passThroughPos2, opponentColor);

          if (kingsideSafe) {
            const kingsideMove: Move = {
              from: { row: pos.row, col: pos.col },
              to: { row: kingRow, col: 6 },
              type: MoveType.CASTLING_KINGSIDE,
            };
            moves.push(kingsideMove);
          }
        }
      }
    }

    // Queenside castling
    const queensideRookMoved =
      color === PieceColor.WHITE
        ? whiteRookQueensideMoved
        : blackRookQueensideMoved;

    if (!queensideRookMoved) {
      const queensideRookPos: Position = { row: kingRow, col: 0 };
      const rook = getPieceAt(board, queensideRookPos);

      if (
        rook &&
        rook.type === PieceType.ROOK &&
        rook.color === color
      ) {
        // Check squares between king and rook are empty (cols 1, 2, 3)
        const queensideEmpty =
          getPieceAt(board, { row: kingRow, col: 1 }) === null &&
          getPieceAt(board, { row: kingRow, col: 2 }) === null &&
          getPieceAt(board, { row: kingRow, col: 3 }) === null;

        if (queensideEmpty) {
          // Check that king doesn't pass through or land on attacked squares (cols 2, 3)
          const passThroughPos1: Position = { row: kingRow, col: 3 };
          const passThroughPos2: Position = { row: kingRow, col: 2 };

          const queensideSafe =
            !isSquareAttacked(board, passThroughPos1, opponentColor) &&
            !isSquareAttacked(board, passThroughPos2, opponentColor);

          if (queensideSafe) {
            const queensideMove: Move = {
              from: { row: pos.row, col: pos.col },
              to: { row: kingRow, col: 2 },
              type: MoveType.CASTLING_QUEENSIDE,
            };
            moves.push(queensideMove);
          }
        }
      }
    }

    return moves;
  } catch (error) {
    throw new Error(
      `getCastlingMoves failed at pos (${pos.row}, ${pos.col}): ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  }
}