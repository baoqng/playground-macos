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

function isInBounds(position: Position): boolean {
  return position.row >= 0 && position.row <= 7 && position.col >= 0 && position.col <= 7;
}

function getPieceAt(board: Board, position: Position): Square {
  if (!isInBounds(position)) return null;
  return board[position.row][position.col];
}

function isOccupiedByColor(board: Board, position: Position, color: PieceColor): boolean {
  const piece = getPieceAt(board, position);
  return piece !== null && piece.color === color;
}

function isOccupiedByOpponent(board: Board, position: Position, color: PieceColor): boolean {
  const piece = getPieceAt(board, position);
  return piece !== null && piece.color !== color;
}

function isEmpty(board: Board, position: Position): boolean {
  return getPieceAt(board, position) === null;
}

function validateBoardAndPosition(board: Board, position: Position): void {
  if (!Array.isArray(board)) {
    throw new TypeError('board must be a 2D array');
  }
  if (
    typeof position !== 'object' ||
    position === null ||
    typeof position.row !== 'number' ||
    typeof position.col !== 'number'
  ) {
    throw new TypeError('position must be an object with numeric row and col');
  }
  if (!isInBounds(position)) {
    throw new Error(`position (${position.row}, ${position.col}) is out of bounds`);
  }
}

function validateColor(color: PieceColor): void {
  if (color !== PieceColor.White && color !== PieceColor.Black) {
    throw new TypeError(`color must be a valid PieceColor, got: ${color}`);
  }
}

export function getSlidingMoves(
  board: Board,
  position: Position,
  color: PieceColor,
  directions: Position[]
): Move[] {
  validateBoardAndPosition(board, position);
  validateColor(color);

  if (!Array.isArray(directions)) {
    throw new TypeError('directions must be an array of Position');
  }

  const moves: Move[] = [];

  for (const dir of directions) {
    if (
      typeof dir !== 'object' ||
      dir === null ||
      typeof dir.row !== 'number' ||
      typeof dir.col !== 'number'
    ) {
      throw new TypeError('each direction must be an object with numeric row and col');
    }

    let current: Position = {
      row: position.row + dir.row,
      col: position.col + dir.col,
    };

    while (isInBounds(current)) {
      const targetPiece = getPieceAt(board, current);

      if (targetPiece === null) {
        moves.push({
          from: { row: position.row, col: position.col },
          to: { row: current.row, col: current.col },
          type: MoveType.Normal,
        });
      } else if (targetPiece.color !== color) {
        moves.push({
          from: { row: position.row, col: position.col },
          to: { row: current.row, col: current.col },
          type: MoveType.Capture,
          capturedPiece: targetPiece,
        });
        break;
      } else {
        // blocked by own piece
        break;
      }

      current = {
        row: current.row + dir.row,
        col: current.col + dir.col,
      };
    }
  }

  return moves;
}

export function getPawnMoves(
  board: Board,
  position: Position,
  color: PieceColor
): Move[] {
  validateBoardAndPosition(board, position);
  validateColor(color);

  const moves: Move[] = [];
  const { row, col } = position;

  // White moves up (decreasing row), Black moves down (increasing row)
  const direction = color === PieceColor.White ? -1 : 1;
  const startRow = color === PieceColor.White ? 6 : 1;
  const promotionRow = color === PieceColor.White ? 0 : 7;

  // Single advance
  const singleAdvance: Position = { row: row + direction, col };
  if (isInBounds(singleAdvance) && isEmpty(board, singleAdvance)) {
    if (singleAdvance.row === promotionRow) {
      moves.push({
        from: { row, col },
        to: { row: singleAdvance.row, col: singleAdvance.col },
        type: MoveType.Promotion,
      });
    } else {
      moves.push({
        from: { row, col },
        to: { row: singleAdvance.row, col: singleAdvance.col },
        type: MoveType.Normal,
      });

      // Double advance from starting row
      if (row === startRow) {
        const doubleAdvance: Position = { row: row + 2 * direction, col };
        if (isInBounds(doubleAdvance) && isEmpty(board, doubleAdvance)) {
          moves.push({
            from: { row, col },
            to: { row: doubleAdvance.row, col: doubleAdvance.col },
            type: MoveType.DoublePawnPush,
          });
        }
      }
    }
  }

  // Diagonal captures
  const captureCols = [col - 1, col + 1];
  for (const captureCol of captureCols) {
    const capturePos: Position = { row: row + direction, col: captureCol };
    if (isInBounds(capturePos)) {
      const targetPiece = getPieceAt(board, capturePos);
      if (targetPiece !== null && targetPiece.color !== color) {
        if (capturePos.row === promotionRow) {
          moves.push({
            from: { row, col },
            to: { row: capturePos.row, col: capturePos.col },
            type: MoveType.PromotionCapture,
            capturedPiece: targetPiece,
          });
        } else {
          moves.push({
            from: { row, col },
            to: { row: capturePos.row, col: capturePos.col },
            type: MoveType.Capture,
            capturedPiece: targetPiece,
          });
        }
      }
    }
  }

  return moves;
}

export function getRookMoves(
  board: Board,
  position: Position,
  color: PieceColor
): Move[] {
  validateBoardAndPosition(board, position);
  validateColor(color);

  const directions: Position[] = [
    { row: -1, col: 0 },
    { row: 1, col: 0 },
    { row: 0, col: -1 },
    { row: 0, col: 1 },
  ];

  return getSlidingMoves(board, position, color, directions);
}

export function getBishopMoves(
  board: Board,
  position: Position,
  color: PieceColor
): Move[] {
  validateBoardAndPosition(board, position);
  validateColor(color);

  const directions: Position[] = [
    { row: -1, col: -1 },
    { row: -1, col: 1 },
    { row: 1, col: -1 },
    { row: 1, col: 1 },
  ];

  return getSlidingMoves(board, position, color, directions);
}

export function getQueenMoves(
  board: Board,
  position: Position,
  color: PieceColor
): Move[] {
  validateBoardAndPosition(board, position);
  validateColor(color);

  const directions: Position[] = [
    { row: -1, col: 0 },
    { row: 1, col: 0 },
    { row: 0, col: -1 },
    { row: 0, col: 1 },
    { row: -1, col: -1 },
    { row: -1, col: 1 },
    { row: 1, col: -1 },
    { row: 1, col: 1 },
  ];

  return getSlidingMoves(board, position, color, directions);
}

export function getKnightMoves(
  board: Board,
  position: Position,
  color: PieceColor
): Move[] {
  validateBoardAndPosition(board, position);
  validateColor(color);

  const moves: Move[] = [];
  const { row, col } = position;

  const knightOffsets: Position[] = [
    { row: -2, col: -1 },
    { row: -2, col: 1 },
    { row: -1, col: -2 },
    { row: -1, col: 2 },
    { row: 1, col: -2 },
    { row: 1, col: 2 },
    { row: 2, col: -1 },
    { row: 2, col: 1 },
  ];

  for (const offset of knightOffsets) {
    const target: Position = { row: row + offset.row, col: col + offset.col };
    if (!isInBounds(target)) continue;

    if (isOccupiedByColor(board, target, color)) continue;

    const targetPiece = getPieceAt(board, target);
    if (targetPiece !== null) {
      moves.push({
        from: { row, col },
        to: { row: target.row, col: target.col },
        type: MoveType.Capture,
        capturedPiece: targetPiece,
      });
    } else {
      moves.push({
        from: { row, col },
        to: { row: target.row, col: target.col },
        type: MoveType.Normal,
      });
    }
  }

  return moves;
}

export function getKingMoves(
  board: Board,
  position: Position,
  color: PieceColor
): Move[] {
  validateBoardAndPosition(board, position);
  validateColor(color);

  const moves: Move[] = [];
  const { row, col } = position;

  const kingOffsets: Position[] = [
    { row: -1, col: -1 },
    { row: -1, col: 0 },
    { row: -1, col: 1 },
    { row: 0, col: -1 },
    { row: 0, col: 1 },
    { row: 1, col: -1 },
    { row: 1, col: 0 },
    { row: 1, col: 1 },
  ];

  for (const offset of kingOffsets) {
    const target: Position = { row: row + offset.row, col: col + offset.col };
    if (!isInBounds(target)) continue;

    if (isOccupiedByColor(board, target, color)) continue;

    const targetPiece = getPieceAt(board, target);
    if (targetPiece !== null) {
      moves.push({
        from: { row, col },
        to: { row: target.row, col: target.col },
        type: MoveType.Capture,
        capturedPiece: targetPiece,
      });
    } else {
      moves.push({
        from: { row, col },
        to: { row: target.row, col: target.col },
        type: MoveType.Normal,
      });
    }
  }

  return moves;
}

export function getRawMoveCandidates(board: Board, position: Position): Move[] {
  if (!Array.isArray(board)) {
    throw new TypeError('board must be a 2D array');
  }
  if (
    typeof position !== 'object' ||
    position === null ||
    typeof position.row !== 'number' ||
    typeof position.col !== 'number'
  ) {
    throw new TypeError('position must be an object with numeric row and col');
  }
  if (!isInBounds(position)) {
    throw new Error(`position (${position.row}, ${position.col}) is out of bounds`);
  }

  const piece = getPieceAt(board, position);
  if (piece === null) {
    return [];
  }

  const { type, color } = piece;

  switch (type) {
    case PieceType.Pawn:
      return getPawnMoves(board, position, color);
    case PieceType.Rook:
      return getRookMoves(board, position, color);
    case PieceType.Bishop:
      return getBishopMoves(board, position, color);
    case PieceType.Queen:
      return getQueenMoves(board, position, color);
    case PieceType.Knight:
      return getKnightMoves(board, position, color);
    case PieceType.King:
      return getKingMoves(board, position, color);
    default: {
      const exhaustiveCheck: never = type;
      throw new Error(`Unknown piece type: ${exhaustiveCheck}`);
    }
  }
}