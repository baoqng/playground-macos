// bloom-deps:
import {
  Board,
  Position,
  Piece,
  PieceType,
  PieceColor,
  BOARD_SIZE,
  WHITE_PAWN_START_ROW,
  BLACK_PAWN_START_ROW,
  WHITE_PAWN_DIRECTION,
  BLACK_PAWN_DIRECTION,
  isInBounds,
} from './types';

function getPawnMoves(board: Board, position: Position, piece: Piece): Position[] {
  const { row, col } = position;
  const moves: Position[] = [];
  const direction = piece.color === 'white' ? WHITE_PAWN_DIRECTION : BLACK_PAWN_DIRECTION;
  const startRow = piece.color === 'white' ? WHITE_PAWN_START_ROW : BLACK_PAWN_START_ROW;

  // Single step forward
  const oneStep = row + direction;
  if (isInBounds(oneStep, col) && board[oneStep][col] === null) {
    moves.push({ row: oneStep, col });

    // Double step from start row
    const twoStep = row + 2 * direction;
    if (row === startRow && isInBounds(twoStep, col) && board[twoStep][col] === null) {
      moves.push({ row: twoStep, col });
    }
  }

  // Diagonal captures
  const captureCols = [col - 1, col + 1];
  for (const captureCol of captureCols) {
    if (isInBounds(oneStep, captureCol)) {
      const target = board[oneStep][captureCol];
      if (target !== null && target.color !== piece.color) {
        moves.push({ row: oneStep, col: captureCol });
      }
    }
  }

  return moves;
}

function getRookMoves(board: Board, position: Position, piece: Piece): Position[] {
  const { row, col } = position;
  const moves: Position[] = [];
  const directions = [
    { dr: -1, dc: 0 },
    { dr: 1, dc: 0 },
    { dr: 0, dc: -1 },
    { dr: 0, dc: 1 },
  ];

  for (const { dr, dc } of directions) {
    let r = row + dr;
    let c = col + dc;
    while (isInBounds(r, c)) {
      const target = board[r][c];
      if (target === null) {
        moves.push({ row: r, col: c });
      } else {
        if (target.color !== piece.color) {
          moves.push({ row: r, col: c });
        }
        break;
      }
      r += dr;
      c += dc;
    }
  }

  return moves;
}

function getKnightMoves(board: Board, position: Position, piece: Piece): Position[] {
  const { row, col } = position;
  const moves: Position[] = [];
  const offsets = [
    { dr: -2, dc: -1 },
    { dr: -2, dc: 1 },
    { dr: -1, dc: -2 },
    { dr: -1, dc: 2 },
    { dr: 1, dc: -2 },
    { dr: 1, dc: 2 },
    { dr: 2, dc: -1 },
    { dr: 2, dc: 1 },
  ];

  for (const { dr, dc } of offsets) {
    const r = row + dr;
    const c = col + dc;
    if (isInBounds(r, c)) {
      const target = board[r][c];
      if (target === null || target.color !== piece.color) {
        moves.push({ row: r, col: c });
      }
    }
  }

  return moves;
}

function getBishopMoves(board: Board, position: Position, piece: Piece): Position[] {
  const { row, col } = position;
  const moves: Position[] = [];
  const directions = [
    { dr: -1, dc: -1 },
    { dr: -1, dc: 1 },
    { dr: 1, dc: -1 },
    { dr: 1, dc: 1 },
  ];

  for (const { dr, dc } of directions) {
    let r = row + dr;
    let c = col + dc;
    while (isInBounds(r, c)) {
      const target = board[r][c];
      if (target === null) {
        moves.push({ row: r, col: c });
      } else {
        if (target.color !== piece.color) {
          moves.push({ row: r, col: c });
        }
        break;
      }
      r += dr;
      c += dc;
    }
  }

  return moves;
}

function getQueenMoves(board: Board, position: Position, piece: Piece): Position[] {
  return [
    ...getRookMoves(board, position, piece),
    ...getBishopMoves(board, position, piece),
  ];
}

function getKingMoves(board: Board, position: Position, piece: Piece): Position[] {
  const { row, col } = position;
  const moves: Position[] = [];
  const offsets = [
    { dr: -1, dc: -1 },
    { dr: -1, dc: 0 },
    { dr: -1, dc: 1 },
    { dr: 0, dc: -1 },
    { dr: 0, dc: 1 },
    { dr: 1, dc: -1 },
    { dr: 1, dc: 0 },
    { dr: 1, dc: 1 },
  ];

  for (const { dr, dc } of offsets) {
    const r = row + dr;
    const c = col + dc;
    if (isInBounds(r, c)) {
      const target = board[r][c];
      if (target === null || target.color !== piece.color) {
        moves.push({ row: r, col: c });
      }
    }
  }

  return moves;
}

export function getRawMoves(board: Board, position: Position): Position[] {
  if (typeof board !== 'object' || board === null) {
    throw new TypeError('board must be a non-null object');
  }
  if (typeof position !== 'object' || position === null) {
    throw new TypeError('position must be a non-null object');
  }

  const { row, col } = position;

  if (typeof row !== 'number' || typeof col !== 'number') {
    throw new TypeError('position row and col must be numbers');
  }

  if (!isInBounds(row, col)) {
    throw new Error(`Position (${row}, ${col}) is out of bounds`);
  }

  const piece = board[row][col];

  if (piece === null || piece === undefined) {
    return [];
  }

  if (typeof piece !== 'object') {
    throw new TypeError('board cell must contain a Piece object or null');
  }

  switch (piece.type) {
    case 'pawn':
      return getPawnMoves(board, position, piece);
    case 'rook':
      return getRookMoves(board, position, piece);
    case 'knight':
      return getKnightMoves(board, position, piece);
    case 'bishop':
      return getBishopMoves(board, position, piece);
    case 'queen':
      return getQueenMoves(board, position, piece);
    case 'king':
      return getKingMoves(board, position, piece);
    default: {
      const exhaustiveCheck: never = piece.type;
      throw new Error(`Unknown piece type: ${exhaustiveCheck}`);
    }
  }
}