// bloom-deps:
import { Board, Position, Color } from './types';
import { getRawMoves } from './moveGeneration';

export function findKingPosition(board: Board, color: Color): Position {
  if (!Array.isArray(board)) {
    throw new TypeError('board must be a 2D array');
  }
  if (color !== 'white' && color !== 'black') {
    throw new TypeError('color must be "white" or "black"');
  }

  for (let row = 0; row < board.length; row++) {
    const boardRow = board[row];
    if (!Array.isArray(boardRow)) {
      continue;
    }
    for (let col = 0; col < boardRow.length; col++) {
      const square = boardRow[col];
      if (
        square !== null &&
        typeof square === 'object' &&
        square.type === 'king' &&
        square.color === color
      ) {
        return { row, col };
      }
    }
  }

  throw new Error(`King not found for color: ${color}`);
}

export function isSquareAttacked(board: Board, position: Position, byColor: Color): boolean {
  if (!Array.isArray(board)) {
    throw new TypeError('board must be a 2D array');
  }
  if (
    position === null ||
    typeof position !== 'object' ||
    typeof position.row !== 'number' ||
    typeof position.col !== 'number'
  ) {
    throw new TypeError('position must be an object with numeric row and col');
  }
  if (byColor !== 'white' && byColor !== 'black') {
    throw new TypeError('byColor must be "white" or "black"');
  }

  const { row, col } = position;

  // Special-case pawn diagonal attacks
  // CONVENTION: row 0 = rank 8 (Black back rank), row 7 = rank 1 (White back rank)
  // White pawns move from row 6 toward row 0 (decreasing row), attack diagonally upward (row - 1)
  // Black pawns move from row 1 toward row 7 (increasing row), attack diagonally downward (row + 1)
  // To check if a square is attacked by a pawn of byColor:
  //   If byColor === 'white': white pawns at (row+1, col±1) attack (row, col)
  //   If byColor === 'black': black pawns at (row-1, col±1) attack (row, col)
  const pawnAttackSourceRow = byColor === 'white' ? row + 1 : row - 1;
  if (pawnAttackSourceRow >= 0 && pawnAttackSourceRow < 8) {
    for (const dc of [-1, 1]) {
      const pawnCol = col + dc;
      if (pawnCol >= 0 && pawnCol < 8) {
        const candidateRow = board[pawnAttackSourceRow];
        if (Array.isArray(candidateRow)) {
          const square = candidateRow[pawnCol];
          if (
            square !== null &&
            typeof square === 'object' &&
            square.type === 'pawn' &&
            square.color === byColor
          ) {
            return true;
          }
        }
      }
    }
  }

  // Check all other pieces using getRawMoves
  for (let r = 0; r < board.length; r++) {
    const boardRow = board[r];
    if (!Array.isArray(boardRow)) {
      continue;
    }
    for (let c = 0; c < boardRow.length; c++) {
      const square = boardRow[c];
      if (
        square === null ||
        typeof square !== 'object' ||
        square.color !== byColor ||
        square.type === 'pawn'
      ) {
        // Skip nulls, wrong color, and pawns (handled above)
        continue;
      }

      let rawMoves: Position[];
      try {
        rawMoves = getRawMoves(board, { row: r, col: c });
      } catch (err) {
        // Log and rethrow to avoid silently swallowing errors
        console.error('getRawMoves failed for position', { row: r, col: c }, err);
        throw err;
      }

      if (!Array.isArray(rawMoves)) {
        continue;
      }

      for (const move of rawMoves) {
        if (
          move !== null &&
          typeof move === 'object' &&
          typeof move.row === 'number' &&
          typeof move.col === 'number' &&
          move.row === row &&
          move.col === col
        ) {
          return true;
        }
      }
    }
  }

  return false;
}

export function isKingInCheck(board: Board, color: Color): boolean {
  if (!Array.isArray(board)) {
    throw new TypeError('board must be a 2D array');
  }
  if (color !== 'white' && color !== 'black') {
    throw new TypeError('color must be "white" or "black"');
  }

  let kingPosition: Position;
  try {
    kingPosition = findKingPosition(board, color);
  } catch (err) {
    // King not found — per requirement, return false (not true)
    console.error('findKingPosition failed', err);
    return false;
  }

  const opponentColor: Color = color === 'white' ? 'black' : 'white';

  return isSquareAttacked(board, kingPosition, opponentColor);
}