// bloom-deps:
import { BoardState, Piece, Position, Color, PieceType } from './types';

export function cloneBoard(board: BoardState): BoardState {
  if (!Array.isArray(board)) {
    throw new TypeError('board must be a 2D array (BoardState)');
  }
  try {
    return board.map(row => {
      if (!Array.isArray(row)) {
        throw new TypeError('Each row of board must be an array');
      }
      return row.map(cell => {
        if (cell === null) return null;
        return { ...cell };
      });
    });
  } catch (err) {
    throw new Error(`cloneBoard failed: ${(err as Error).message}`);
  }
}

export function getPieceAt(board: BoardState, pos: Position): Piece | null {
  if (!Array.isArray(board)) {
    throw new TypeError('board must be a BoardState (2D array)');
  }
  if (pos === null || typeof pos !== 'object') {
    throw new TypeError('pos must be a Position object');
  }
  if (typeof pos.row !== 'number' || typeof pos.col !== 'number') {
    throw new TypeError('pos.row and pos.col must be numbers');
  }
  try {
    const { row, col } = pos;
    if (row < 0 || row > 7 || col < 0 || col > 7) {
      return null;
    }
    const rowArr = board[row];
    if (!Array.isArray(rowArr)) {
      return null;
    }
    const piece = rowArr[col];
    return piece !== undefined ? piece : null;
  } catch (err) {
    throw new Error(`getPieceAt failed: ${(err as Error).message}`);
  }
}

export function setPieceAt(board: BoardState, pos: Position, piece: Piece | null): void {
  if (!Array.isArray(board)) {
    throw new TypeError('board must be a BoardState (2D array)');
  }
  if (pos === null || typeof pos !== 'object') {
    throw new TypeError('pos must be a Position object');
  }
  if (typeof pos.row !== 'number' || typeof pos.col !== 'number') {
    throw new TypeError('pos.row and pos.col must be numbers');
  }
  const { row, col } = pos;
  if (row < 0 || row > 7 || col < 0 || col > 7) {
    throw new Error(`Position (${row}, ${col}) is out of bounds`);
  }
  try {
    const rowArr = board[row];
    if (!Array.isArray(rowArr)) {
      throw new Error(`Board row ${row} is not an array`);
    }
    rowArr[col] = piece;
  } catch (err) {
    throw new Error(`setPieceAt failed: ${(err as Error).message}`);
  }
}

export function findKing(board: BoardState, color: Color): Position {
  if (!Array.isArray(board)) {
    throw new TypeError('board must be a BoardState (2D array)');
  }
  if (color !== Color.White && color !== Color.Black) {
    throw new TypeError('color must be a valid Color enum value');
  }
  try {
    for (let row = 0; row <= 7; row++) {
      const rowArr = board[row];
      if (!Array.isArray(rowArr)) continue;
      for (let col = 0; col <= 7; col++) {
        const piece = rowArr[col];
        if (
          piece !== null &&
          piece !== undefined &&
          piece.color === color &&
          piece.type === PieceType.King
        ) {
          return { row, col };
        }
      }
    }
    throw new Error(`King not found for color: ${color}`);
  } catch (err) {
    throw new Error(`findKing failed: ${(err as Error).message}`);
  }
}

function isOnBoard(row: number, col: number): boolean {
  return row >= 0 && row <= 7 && col >= 0 && col <= 7;
}

function isSquareAttackedByPawn(
  board: BoardState,
  square: Position,
  attackerColor: Color
): boolean {
  const { row, col } = square;
  // Black pawns occupy rows 0-1 initially and move downward (increasing row index)
  // White pawns occupy rows 6-7 initially and move upward (decreasing row index)
  // A pawn attacks diagonally forward relative to its direction of movement.
  // Black pawns move from low row to high row (row increases), so they attack from above the target.
  // White pawns move from high row to low row (row decreases), so they attack from below the target.
  //
  // Per the board init: Black occupies rows 0-1, White occupies rows 6-7.
  // Black pawns move "down" the board increasing row numbers.
  // White pawns move "up" the board decreasing row numbers.
  //
  // If attackerColor is Black, a black pawn at (row-1, col±1) attacks (row, col).
  // If attackerColor is White, a white pawn at (row+1, col±1) attacks (row, col).

  let pawnRow: number;
  if (attackerColor === Color.Black) {
    pawnRow = row - 1;
  } else {
    pawnRow = row + 1;
  }

  if (!isOnBoard(pawnRow, col)) {
    return false;
  }

  for (const dc of [-1, 1]) {
    const pawnCol = col + dc;
    if (!isOnBoard(pawnRow, pawnCol)) continue;
    const piece = board[pawnRow]?.[pawnCol];
    if (
      piece !== null &&
      piece !== undefined &&
      piece.color === attackerColor &&
      piece.type === PieceType.Pawn
    ) {
      return true;
    }
  }
  return false;
}

function isSquareAttackedByKnight(
  board: BoardState,
  square: Position,
  attackerColor: Color
): boolean {
  const { row, col } = square;
  const knightMoves = [
    [-2, -1], [-2, 1],
    [-1, -2], [-1, 2],
    [1, -2],  [1, 2],
    [2, -1],  [2, 1]
  ];
  for (const [dr, dc] of knightMoves) {
    const r = row + dr;
    const c = col + dc;
    if (!isOnBoard(r, c)) continue;
    const piece = board[r]?.[c];
    if (
      piece !== null &&
      piece !== undefined &&
      piece.color === attackerColor &&
      piece.type === PieceType.Knight
    ) {
      return true;
    }
  }
  return false;
}

function isSquareAttackedByKing(
  board: BoardState,
  square: Position,
  attackerColor: Color
): boolean {
  const { row, col } = square;
  const kingMoves = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1],           [0, 1],
    [1, -1],  [1, 0],  [1, 1]
  ];
  for (const [dr, dc] of kingMoves) {
    const r = row + dr;
    const c = col + dc;
    if (!isOnBoard(r, c)) continue;
    const piece = board[r]?.[c];
    if (
      piece !== null &&
      piece !== undefined &&
      piece.color === attackerColor &&
      piece.type === PieceType.King
    ) {
      return true;
    }
  }
  return false;
}

function isSquareAttackedBySlidingPiece(
  board: BoardState,
  square: Position,
  attackerColor: Color,
  directions: [number, number][],
  pieceTypes: PieceType[]
): boolean {
  const { row, col } = square;
  for (const [dr, dc] of directions) {
    let r = row + dr;
    let c = col + dc;
    while (isOnBoard(r, c)) {
      const piece = board[r]?.[c];
      if (piece !== null && piece !== undefined) {
        if (piece.color === attackerColor && pieceTypes.includes(piece.type)) {
          return true;
        }
        // Blocked by any piece
        break;
      }
      r += dr;
      c += dc;
    }
  }
  return false;
}

export function isSquareAttackedBy(
  board: BoardState,
  square: Position,
  attackerColor: Color
): boolean {
  if (!Array.isArray(board)) {
    throw new TypeError('board must be a BoardState (2D array)');
  }
  if (square === null || typeof square !== 'object') {
    throw new TypeError('square must be a Position object');
  }
  if (typeof square.row !== 'number' || typeof square.col !== 'number') {
    throw new TypeError('square.row and square.col must be numbers');
  }
  if (attackerColor !== Color.White && attackerColor !== Color.Black) {
    throw new TypeError('attackerColor must be a valid Color enum value');
  }

  try {
    // Check pawn attacks (special-cased, not via move generator)
    if (isSquareAttackedByPawn(board, square, attackerColor)) {
      return true;
    }

    // Check knight attacks
    if (isSquareAttackedByKnight(board, square, attackerColor)) {
      return true;
    }

    // Check king attacks
    if (isSquareAttackedByKing(board, square, attackerColor)) {
      return true;
    }

    // Check rook / queen (orthogonal directions)
    const orthogonalDirs: [number, number][] = [
      [-1, 0], [1, 0], [0, -1], [0, 1]
    ];
    if (
      isSquareAttackedBySlidingPiece(
        board,
        square,
        attackerColor,
        orthogonalDirs,
        [PieceType.Rook, PieceType.Queen]
      )
    ) {
      return true;
    }

    // Check bishop / queen (diagonal directions)
    const diagonalDirs: [number, number][] = [
      [-1, -1], [-1, 1], [1, -1], [1, 1]
    ];
    if (
      isSquareAttackedBySlidingPiece(
        board,
        square,
        attackerColor,
        diagonalDirs,
        [PieceType.Bishop, PieceType.Queen]
      )
    ) {
      return true;
    }

    return false;
  } catch (err) {
    throw new Error(`isSquareAttackedBy failed: ${(err as Error).message}`);
  }
}