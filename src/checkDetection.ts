// bloom-deps:

import { Board, Color, Move, Piece, PieceType, Position, Square } from './types';
import { cloneBoard, getPiece, isInBounds, setPiece } from './board';
import { getCandidateMoves } from './moveGeneration';

export function findKingPosition(board: Board, color: Color): Position {
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (piece && piece.type === 'king' && piece.color === color) {
        return { row, col };
      }
    }
  }
  throw new Error(`King not found for color: ${color}`);
}

export function isSquareAttackedBy(
  board: Board,
  position: Position,
  attackerColor: Color
): boolean {
  const { row, col } = position;

  // Check pawn attacks (special-cased, not via move generator)
  const pawnDirection = attackerColor === 'white' ? 1 : -1;
  const pawnAttackRow = row + pawnDirection;
  if (pawnAttackRow >= 0 && pawnAttackRow < 8) {
    for (const pawnCol of [col - 1, col + 1]) {
      if (pawnCol >= 0 && pawnCol < 8) {
        const piece = board[pawnAttackRow][pawnCol];
        if (piece && piece.type === 'pawn' && piece.color === attackerColor) {
          return true;
        }
      }
    }
  }

  // Check knight attacks
  const knightMoves = [
    { row: row - 2, col: col - 1 },
    { row: row - 2, col: col + 1 },
    { row: row - 1, col: col - 2 },
    { row: row - 1, col: col + 2 },
    { row: row + 1, col: col - 2 },
    { row: row + 1, col: col + 2 },
    { row: row + 2, col: col - 1 },
    { row: row + 2, col: col + 1 },
  ];
  for (const pos of knightMoves) {
    if (pos.row >= 0 && pos.row < 8 && pos.col >= 0 && pos.col < 8) {
      const piece = board[pos.row][pos.col];
      if (piece && piece.type === 'knight' && piece.color === attackerColor) {
        return true;
      }
    }
  }

  // Check king attacks
  const kingMoves = [
    { row: row - 1, col: col - 1 },
    { row: row - 1, col: col },
    { row: row - 1, col: col + 1 },
    { row: row, col: col - 1 },
    { row: row, col: col + 1 },
    { row: row + 1, col: col - 1 },
    { row: row + 1, col: col },
    { row: row + 1, col: col + 1 },
  ];
  for (const pos of kingMoves) {
    if (pos.row >= 0 && pos.row < 8 && pos.col >= 0 && pos.col < 8) {
      const piece = board[pos.row][pos.col];
      if (piece && piece.type === 'king' && piece.color === attackerColor) {
        return true;
      }
    }
  }

  // Check sliding attacks: rook/queen (horizontal and vertical)
  const rookDirections = [
    { row: -1, col: 0 },
    { row: 1, col: 0 },
    { row: 0, col: -1 },
    { row: 0, col: 1 },
  ];
  for (const dir of rookDirections) {
    let r = row + dir.row;
    let c = col + dir.col;
    while (r >= 0 && r < 8 && c >= 0 && c < 8) {
      const piece = board[r][c];
      if (piece) {
        if (
          piece.color === attackerColor &&
          (piece.type === 'rook' || piece.type === 'queen')
        ) {
          return true;
        }
        break;
      }
      r += dir.row;
      c += dir.col;
    }
  }

  // Check sliding attacks: bishop/queen (diagonal)
  const bishopDirections = [
    { row: -1, col: -1 },
    { row: -1, col: 1 },
    { row: 1, col: -1 },
    { row: 1, col: 1 },
  ];
  for (const dir of bishopDirections) {
    let r = row + dir.row;
    let c = col + dir.col;
    while (r >= 0 && r < 8 && c >= 0 && c < 8) {
      const piece = board[r][c];
      if (piece) {
        if (
          piece.color === attackerColor &&
          (piece.type === 'bishop' || piece.type === 'queen')
        ) {
          return true;
        }
        break;
      }
      r += dir.row;
      c += dir.col;
    }
  }

  return false;
}

export function isKingInCheck(board: Board, color: Color): boolean {
  try {
    const kingPos = findKingPosition(board, color);
    const attackerColor: Color = color === 'white' ? 'black' : 'white';
    return isSquareAttackedBy(board, kingPos, attackerColor);
  } catch (err) {
    // King not found — rethrow with context
    throw new Error(`isKingInCheck failed: ${(err as Error).message}`);
  }
}

function applyMoveToBoard(board: Board, move: Move): Board {
  const newBoard = cloneBoard(board);

  const { from, to, moveType, promotionPiece } = move;
  const piece = newBoard[from.row][from.col];

  if (!piece) {
    return newBoard;
  }

  // Move the piece
  newBoard[from.row][from.col] = null;

  // Handle promotion
  if (moveType === 'promotion' && promotionPiece) {
    newBoard[to.row][to.col] = {
      type: promotionPiece,
      color: piece.color,
      hasMoved: true,
    };
  } else {
    newBoard[to.row][to.col] = { ...piece, hasMoved: true };
  }

  // Handle en passant capture
  if (moveType === 'enPassant') {
    const capturedPawnRow = from.row;
    const capturedPawnCol = to.col;
    newBoard[capturedPawnRow][capturedPawnCol] = null;
  }

  // Handle castling: move rook
  if (moveType === 'castleKingside') {
    const rookFromCol = 7;
    const rookToCol = 5;
    const rook = newBoard[from.row][rookFromCol];
    newBoard[from.row][rookFromCol] = null;
    if (rook) {
      newBoard[from.row][rookToCol] = { ...rook, hasMoved: true };
    }
  }

  if (moveType === 'castleQueenside') {
    const rookFromCol = 0;
    const rookToCol = 3;
    const rook = newBoard[from.row][rookFromCol];
    newBoard[from.row][rookFromCol] = null;
    if (rook) {
      newBoard[from.row][rookToCol] = { ...rook, hasMoved: true };
    }
  }

  return newBoard;
}

export function filterLegalMoves(board: Board, moves: Move[], color: Color): Move[] {
  if (!Array.isArray(moves)) {
    throw new TypeError('moves must be an array');
  }
  if (color !== 'white' && color !== 'black') {
    throw new TypeError('color must be "white" or "black"');
  }

  const legalMoves: Move[] = [];

  for (const move of moves) {
    try {
      const boardAfterMove = applyMoveToBoard(board, move);
      const inCheck = isKingInCheck(boardAfterMove, color);
      if (!inCheck) {
        legalMoves.push(move);
      }
    } catch (err) {
      // If king not found after move, skip — rethrow unexpected errors
      const message = (err as Error).message || '';
      if (!message.includes('King not found')) {
        throw err;
      }
    }
  }

  return legalMoves;
}

export function getAllAttackedSquares(board: Board, attackerColor: Color): Position[] {
  if (attackerColor !== 'white' && attackerColor !== 'black') {
    throw new TypeError('attackerColor must be "white" or "black"');
  }

  const attacked: Position[] = [];

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const position: Position = { row, col };
      if (isSquareAttackedBy(board, position, attackerColor)) {
        attacked.push(position);
      }
    }
  }

  return attacked;
}