// bloom-deps:
import { BoardState, Position, Color, Move, MoveFlag, Piece } from './types';
import { getPieceAt, isSquareAttackedBy } from './boardUtils';

function isValidSquareLocal(row: number, col: number): boolean {
  return row >= 0 && row <= 7 && col >= 0 && col <= 7;
}

function buildMove(from: Position, to: Position, captured: Piece | null | undefined): Move {
  return {
    from: { row: from.row, col: from.col },
    to: { row: to.row, col: to.col },
    captured: captured ?? null,
    flag: MoveFlag.None,
  };
}

function slidingMoves(
  board: BoardState,
  pos: Position,
  color: Color,
  directions: Array<[number, number]>
): Move[] {
  if (board === null || board === undefined) {
    throw new TypeError('board must be a valid BoardState');
  }
  if (pos === null || pos === undefined) {
    throw new TypeError('pos must be a valid Position');
  }
  if (!isValidSquareLocal(pos.row, pos.col)) {
    throw new Error(`Position (${pos.row}, ${pos.col}) is out of bounds`);
  }

  const moves: Move[] = [];

  for (const [dr, dc] of directions) {
    let r = pos.row + dr;
    let c = pos.col + dc;

    while (isValidSquareLocal(r, c)) {
      const target = getPieceAt(board, { row: r, col: c });

      if (target === null) {
        moves.push(buildMove(pos, { row: r, col: c }, null));
      } else if (target.color !== color) {
        // Enemy piece: capture and stop
        moves.push(buildMove(pos, { row: r, col: c }, target));
        break;
      } else {
        // Friendly piece: blocked, stop
        break;
      }

      r += dr;
      c += dc;
    }
  }

  return moves;
}

export function generateRookMoves(board: BoardState, pos: Position, color: Color): Move[] {
  if (board === null || board === undefined) {
    throw new TypeError('board must be a valid BoardState');
  }
  if (pos === null || pos === undefined) {
    throw new TypeError('pos must be a valid Position');
  }
  if (color === null || color === undefined) {
    throw new TypeError('color must be a valid Color');
  }
  if (!isValidSquareLocal(pos.row, pos.col)) {
    throw new Error(`Position (${pos.row}, ${pos.col}) is out of bounds`);
  }

  const directions: Array<[number, number]> = [
    [0, 1],
    [0, -1],
    [1, 0],
    [-1, 0],
  ];

  try {
    return slidingMoves(board, pos, color, directions);
  } catch (err) {
    throw new Error(`generateRookMoves failed at (${pos.row},${pos.col}): ${(err as Error).message}`);
  }
}

export function generateBishopMoves(board: BoardState, pos: Position, color: Color): Move[] {
  if (board === null || board === undefined) {
    throw new TypeError('board must be a valid BoardState');
  }
  if (pos === null || pos === undefined) {
    throw new TypeError('pos must be a valid Position');
  }
  if (color === null || color === undefined) {
    throw new TypeError('color must be a valid Color');
  }
  if (!isValidSquareLocal(pos.row, pos.col)) {
    throw new Error(`Position (${pos.row}, ${pos.col}) is out of bounds`);
  }

  const directions: Array<[number, number]> = [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ];

  try {
    return slidingMoves(board, pos, color, directions);
  } catch (err) {
    throw new Error(`generateBishopMoves failed at (${pos.row},${pos.col}): ${(err as Error).message}`);
  }
}

export function generateQueenMoves(board: BoardState, pos: Position, color: Color): Move[] {
  if (board === null || board === undefined) {
    throw new TypeError('board must be a valid BoardState');
  }
  if (pos === null || pos === undefined) {
    throw new TypeError('pos must be a valid Position');
  }
  if (color === null || color === undefined) {
    throw new TypeError('color must be a valid Color');
  }
  if (!isValidSquareLocal(pos.row, pos.col)) {
    throw new Error(`Position (${pos.row}, ${pos.col}) is out of bounds`);
  }

  const directions: Array<[number, number]> = [
    [0, 1],
    [0, -1],
    [1, 0],
    [-1, 0],
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ];

  try {
    return slidingMoves(board, pos, color, directions);
  } catch (err) {
    throw new Error(`generateQueenMoves failed at (${pos.row},${pos.col}): ${(err as Error).message}`);
  }
}

export function generateKnightMoves(board: BoardState, pos: Position, color: Color): Move[] {
  if (board === null || board === undefined) {
    throw new TypeError('board must be a valid BoardState');
  }
  if (pos === null || pos === undefined) {
    throw new TypeError('pos must be a valid Position');
  }
  if (color === null || color === undefined) {
    throw new TypeError('color must be a valid Color');
  }
  if (!isValidSquareLocal(pos.row, pos.col)) {
    throw new Error(`Position (${pos.row}, ${pos.col}) is out of bounds`);
  }

  const offsets: Array<[number, number]> = [
    [-2, -1],
    [-2, 1],
    [-1, -2],
    [-1, 2],
    [1, -2],
    [1, 2],
    [2, -1],
    [2, 1],
  ];

  const moves: Move[] = [];

  try {
    for (const [dr, dc] of offsets) {
      const r = pos.row + dr;
      const c = pos.col + dc;

      if (!isValidSquareLocal(r, c)) {
        continue;
      }

      const target = getPieceAt(board, { row: r, col: c });

      if (target === null) {
        moves.push(buildMove(pos, { row: r, col: c }, null));
      } else if (target.color !== color) {
        // Enemy piece: capture
        moves.push(buildMove(pos, { row: r, col: c }, target));
      }
      // Friendly piece: skip
    }

    return moves;
  } catch (err) {
    throw new Error(`generateKnightMoves failed at (${pos.row},${pos.col}): ${(err as Error).message}`);
  }
}