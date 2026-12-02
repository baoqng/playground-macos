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
} from "./types";
import {
  getPieceAt,
  isInBounds,
} from "./board";

export function getSlidingMoves(
  board: Board,
  pos: Position,
  piece: Piece,
  directions: Position[]
): Move[] {
  const moves: Move[] = [];

  for (const dir of directions) {
    let current: Position = { row: pos.row + dir.row, col: pos.col + dir.col };

    while (isInBounds(current)) {
      const target: Square = getPieceAt(board, current);

      if (target === null) {
        moves.push({
          from: { row: pos.row, col: pos.col },
          to: { row: current.row, col: current.col },
          type: MoveType.NORMAL,
        });
      } else if (target.color !== piece.color) {
        moves.push({
          from: { row: pos.row, col: pos.col },
          to: { row: current.row, col: current.col },
          type: MoveType.NORMAL,
          capturedPiece: target,
        });
        break;
      } else {
        break;
      }

      current = { row: current.row + dir.row, col: current.col + dir.col };
    }
  }

  return moves;
}

export function getPawnMoves(
  board: Board,
  pos: Position,
  piece: Piece
): Move[] {
  const moves: Move[] = [];
  const { row, col } = pos;

  // Black occupies rows 0-1, White occupies rows 6-7
  // Black pawns move downward (increasing row), White pawns move upward (decreasing row)
  const direction = piece.color === PieceColor.WHITE ? -1 : 1;
  const startRow = piece.color === PieceColor.WHITE ? 6 : 1;
  const promotionRow = piece.color === PieceColor.WHITE ? 0 : 7;

  // Single advance
  const oneStep: Position = { row: row + direction, col };
  if (isInBounds(oneStep) && getPieceAt(board, oneStep) === null) {
    if (oneStep.row === promotionRow) {
      moves.push({
        from: { row, col },
        to: { row: oneStep.row, col: oneStep.col },
        type: MoveType.PROMOTION,
        promotionType: PieceType.QUEEN,
      });
    } else {
      moves.push({
        from: { row, col },
        to: { row: oneStep.row, col: oneStep.col },
        type: MoveType.NORMAL,
      });
    }

    // Double advance from starting row
    if (row === startRow) {
      const twoStep: Position = { row: row + direction * 2, col };
      if (isInBounds(twoStep) && getPieceAt(board, twoStep) === null) {
        moves.push({
          from: { row, col },
          to: { row: twoStep.row, col: twoStep.col },
          type: MoveType.DOUBLE_PAWN,
        });
      }
    }
  }

  // Diagonal captures
  const captureCols = [col - 1, col + 1];
  for (const captureCol of captureCols) {
    const capturePos: Position = { row: row + direction, col: captureCol };
    if (isInBounds(capturePos)) {
      const target = getPieceAt(board, capturePos);
      if (target !== null && target.color !== piece.color) {
        if (capturePos.row === promotionRow) {
          moves.push({
            from: { row, col },
            to: { row: capturePos.row, col: capturePos.col },
            type: MoveType.PROMOTION,
            capturedPiece: target,
            promotionType: PieceType.QUEEN,
          });
        } else {
          moves.push({
            from: { row, col },
            to: { row: capturePos.row, col: capturePos.col },
            type: MoveType.NORMAL,
            capturedPiece: target,
          });
        }
      }
    }
  }

  return moves;
}

export function getRookMoves(
  board: Board,
  pos: Position,
  piece: Piece
): Move[] {
  const directions: Position[] = [
    { row: -1, col: 0 },
    { row: 1, col: 0 },
    { row: 0, col: -1 },
    { row: 0, col: 1 },
  ];
  return getSlidingMoves(board, pos, piece, directions);
}

export function getBishopMoves(
  board: Board,
  pos: Position,
  piece: Piece
): Move[] {
  const directions: Position[] = [
    { row: -1, col: -1 },
    { row: -1, col: 1 },
    { row: 1, col: -1 },
    { row: 1, col: 1 },
  ];
  return getSlidingMoves(board, pos, piece, directions);
}

export function getQueenMoves(
  board: Board,
  pos: Position,
  piece: Piece
): Move[] {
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
  return getSlidingMoves(board, pos, piece, directions);
}

export function getKnightMoves(
  board: Board,
  pos: Position,
  piece: Piece
): Move[] {
  const moves: Move[] = [];
  const { row, col } = pos;

  const offsets: Position[] = [
    { row: -2, col: -1 },
    { row: -2, col: 1 },
    { row: -1, col: -2 },
    { row: -1, col: 2 },
    { row: 1, col: -2 },
    { row: 1, col: 2 },
    { row: 2, col: -1 },
    { row: 2, col: 1 },
  ];

  for (const offset of offsets) {
    const target: Position = { row: row + offset.row, col: col + offset.col };
    if (!isInBounds(target)) continue;

    const targetPiece = getPieceAt(board, target);
    if (targetPiece === null) {
      moves.push({
        from: { row, col },
        to: { row: target.row, col: target.col },
        type: MoveType.NORMAL,
      });
    } else if (targetPiece.color !== piece.color) {
      moves.push({
        from: { row, col },
        to: { row: target.row, col: target.col },
        type: MoveType.NORMAL,
        capturedPiece: targetPiece,
      });
    }
  }

  return moves;
}

export function getKingMoves(
  board: Board,
  pos: Position,
  piece: Piece
): Move[] {
  const moves: Move[] = [];
  const { row, col } = pos;

  const offsets: Position[] = [
    { row: -1, col: -1 },
    { row: -1, col: 0 },
    { row: -1, col: 1 },
    { row: 0, col: -1 },
    { row: 0, col: 1 },
    { row: 1, col: -1 },
    { row: 1, col: 0 },
    { row: 1, col: 1 },
  ];

  for (const offset of offsets) {
    const target: Position = { row: row + offset.row, col: col + offset.col };
    if (!isInBounds(target)) continue;

    const targetPiece = getPieceAt(board, target);
    if (targetPiece === null) {
      moves.push({
        from: { row, col },
        to: { row: target.row, col: target.col },
        type: MoveType.NORMAL,
      });
    } else if (targetPiece.color !== piece.color) {
      moves.push({
        from: { row, col },
        to: { row: target.row, col: target.col },
        type: MoveType.NORMAL,
        capturedPiece: targetPiece,
      });
    }
  }

  return moves;
}

export function getRawMoves(board: Board, pos: Position): Move[] {
  if (!isInBounds(pos)) {
    throw new Error(`Position out of bounds: row=${pos.row}, col=${pos.col}`);
  }

  const piece = getPieceAt(board, pos);
  if (piece === null) {
    return [];
  }

  try {
    switch (piece.type) {
      case PieceType.PAWN:
        return getPawnMoves(board, pos, piece);
      case PieceType.ROOK:
        return getRookMoves(board, pos, piece);
      case PieceType.BISHOP:
        return getBishopMoves(board, pos, piece);
      case PieceType.QUEEN:
        return getQueenMoves(board, pos, piece);
      case PieceType.KNIGHT:
        return getKnightMoves(board, pos, piece);
      case PieceType.KING:
        return getKingMoves(board, pos, piece);
      default:
        throw new Error(`Unknown piece type: ${(piece as Piece).type}`);
    }
  } catch (error) {
    throw new Error(
      `Failed to get raw moves for piece at row=${pos.row}, col=${pos.col}: ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  }
}