// bloom-deps:
import {
  Board,
  Move,
  MoveType,
  Piece,
  PieceColor,
  PieceType,
  Position,
  Square,
} from './types';
import { cloneBoard, getPieceAt, isInBounds, setPieceAt } from './board';
import { getRawMoveCandidates } from './movePatterns';

export function findKingPosition(board: Board, color: PieceColor): Position {
  if (board === null || board === undefined) {
    throw new TypeError('board must be a valid Board');
  }
  if (color !== PieceColor.White && color !== PieceColor.Black) {
    throw new TypeError('color must be a valid PieceColor');
  }

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const square = board[row]?.[col];
      if (
        square !== null &&
        square !== undefined &&
        square.type === PieceType.King &&
        square.color === color
      ) {
        return { row, col };
      }
    }
  }

  throw new Error(`King not found for color: ${color}`);
}

export function isSquareAttacked(
  board: Board,
  position: Position,
  byColor: PieceColor
): boolean {
  if (board === null || board === undefined) {
    throw new TypeError('board must be a valid Board');
  }
  if (
    position === null ||
    position === undefined ||
    typeof position.row !== 'number' ||
    typeof position.col !== 'number'
  ) {
    throw new TypeError('position must be a valid Position');
  }
  if (byColor !== PieceColor.White && byColor !== PieceColor.Black) {
    throw new TypeError('byColor must be a valid PieceColor');
  }

  if (!isInBounds(position)) {
    return false;
  }

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const square = board[row]?.[col];
      if (square === null || square === undefined) {
        continue;
      }
      if (square.color !== byColor) {
        continue;
      }

      const attackerPos: Position = { row, col };
      const piece = square;

      // Special handling for pawns: check diagonal attacks directly
      if (piece.type === PieceType.Pawn) {
        const direction = piece.color === PieceColor.White ? -1 : 1;
        const attackRow = row + direction;
        
        // Pawn attacks diagonally left and right
        if (
          (attackRow === position.row && col - 1 === position.col) ||
          (attackRow === position.row && col + 1 === position.col)
        ) {
          return true;
        }
        continue;
      }

      let candidates: Move[];
      try {
        candidates = getRawMoveCandidates(board, attackerPos);
      } catch {
        candidates = [];
      }

      for (const move of candidates) {
        if (
          move.to.row === position.row &&
          move.to.col === position.col
        ) {
          return true;
        }
      }
    }
  }

  return false;
}

export function isKingInCheck(board: Board, color: PieceColor): boolean {
  if (board === null || board === undefined) {
    throw new TypeError('board must be a valid Board');
  }
  if (color !== PieceColor.White && color !== PieceColor.Black) {
    throw new TypeError('color must be a valid PieceColor');
  }

  let kingPos: Position;
  try {
    kingPos = findKingPosition(board, color);
  } catch (error) {
    throw new Error(`isKingInCheck failed: ${(error as Error).message}`, {
      cause: error,
    });
  }

  const opponentColor =
    color === PieceColor.White ? PieceColor.Black : PieceColor.White;

  return isSquareAttacked(board, kingPos, opponentColor);
}

export function applyMove(board: Board, move: Move): Board {
  if (board === null || board === undefined) {
    throw new TypeError('board must be a valid Board');
  }
  if (
    move === null ||
    move === undefined ||
    move.from === null ||
    move.from === undefined ||
    move.to === null ||
    move.to === undefined
  ) {
    throw new TypeError('move must be a valid Move');
  }

  if (typeof move.from.row !== 'number' || typeof move.from.col !== 'number') {
    throw new TypeError('move.from must have numeric row and col');
  }
  if (typeof move.to.row !== 'number' || typeof move.to.col !== 'number') {
    throw new TypeError('move.to must have numeric row and col');
  }

  if (!isInBounds(move.from)) {
    throw new Error('move.from is out of bounds');
  }
  if (!isInBounds(move.to)) {
    throw new Error('move.to is out of bounds');
  }

  const newBoard = cloneBoard(board);
  const piece = getPieceAt(newBoard, move.from);

  if (piece === null || piece === undefined) {
    throw new Error(
      `No piece at source position (${move.from.row}, ${move.from.col})`
    );
  }

  // Remove piece from source
  setPieceAt(newBoard, move.from, null);

  // Handle special move types
  if (
    move.type === MoveType.EnPassant
  ) {
    // Move the pawn
    setPieceAt(newBoard, move.to, piece);

    // Remove the captured pawn — it's on the same row as 'from', same col as 'to'
    const capturedPawnRow = move.from.row;
    const capturedPawnCol = move.to.col;
    setPieceAt(newBoard, { row: capturedPawnRow, col: capturedPawnCol }, null);
  } else if (move.type === MoveType.CastleKingside) {
    // Move king to g-file (col 6)
    setPieceAt(newBoard, move.to, piece);

    // Move rook from h-file (col 7) to f-file (col 5)
    const rookRow = move.from.row;
    const rook = getPieceAt(newBoard, { row: rookRow, col: 7 });
    if (rook !== null && rook !== undefined) {
      setPieceAt(newBoard, { row: rookRow, col: 7 }, null);
      setPieceAt(newBoard, { row: rookRow, col: 5 }, rook);
    }
  } else if (move.type === MoveType.CastleQueenside) {
    // Move king to c-file (col 2)
    setPieceAt(newBoard, move.to, piece);

    // Move rook from a-file (col 0) to d-file (col 3)
    const rookRow = move.from.row;
    const rook = getPieceAt(newBoard, { row: rookRow, col: 0 });
    if (rook !== null && rook !== undefined) {
      setPieceAt(newBoard, { row: rookRow, col: 0 }, null);
      setPieceAt(newBoard, { row: rookRow, col: 3 }, rook);
    }
  } else if (
    move.type === MoveType.Promotion ||
    move.type === MoveType.PromotionCapture
  ) {
    // Promote pawn to queen
    const promotedPiece: Piece = {
      type: PieceType.Queen,
      color: piece.color,
    };
    setPieceAt(newBoard, move.to, promotedPiece);
  } else {
    // Normal, Capture, DoublePawnPush
    setPieceAt(newBoard, move.to, piece);
  }

  return newBoard;
}