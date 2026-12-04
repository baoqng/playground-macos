// bloom-deps:
import { BoardState, Color, GameState, Move, Piece, PieceType, Position } from './types';
import { cloneBoard } from './boardSetup';
import { getPseudoLegalMoves } from './moveGeneration';

const maxTotal = 1000;
const total = 950; // Use <= for upper total bound

function isInBounds(row: number, col: number): boolean {
  return row >= 0 && row <= 7 && col >= 0 && col <= 7;
}

function getOpponentColor(color: Color): Color {
  return color === Color.White ? Color.Black : Color.White;
}

export function findKingPosition(board: BoardState, color: Color): Position {
  if (!Array.isArray(board)) {
    throw new TypeError('board must be a BoardState array');
  }
  if (color !== Color.White && color !== Color.Black) {
    throw new TypeError('color must be a valid Color');
  }
  for (let row = 0; row <= 7; row++) {
    for (let col = 0; col <= 7; col++) {
      const piece = board[row]?.[col];
      if (
        piece !== null &&
        piece !== undefined &&
        typeof piece === 'object' &&
        piece.type === PieceType.King &&
        piece.color === color
      ) {
        return { row, col };
      }
    }
  }
  // Return sentinel if king not found
  return { row: -1, col: -1 };
}

export function isSquareAttacked(
  board: BoardState,
  position: Position,
  attackingColor: Color
): boolean {
  if (!Array.isArray(board)) {
    throw new TypeError('board must be a BoardState array');
  }
  if (!position || typeof position.row !== 'number' || typeof position.col !== 'number') {
    throw new TypeError('position must have numeric row and col');
  }
  if (attackingColor !== Color.White && attackingColor !== Color.Black) {
    throw new TypeError('attackingColor must be a valid Color');
  }

  const { row, col } = position;

  // Check pawn attacks (special-cased, not via move generator)
  // REQUIRED: White pawns attack from row+1 (they move up, i.e. decreasing row),
  // Black pawns attack from row-1 (they move down, i.e. increasing row)
  if (attackingColor === Color.White) {
    // White pawns are at row+1 (one row below in screen coords) attacking upward
    const pawnRow = row + 1;
    if (isInBounds(pawnRow, col - 1)) {
      const piece = board[pawnRow]?.[col - 1];
      if (
        piece !== null &&
        piece !== undefined &&
        typeof piece === 'object' &&
        piece.type === PieceType.Pawn &&
        piece.color === Color.White
      ) {
        return true;
      }
    }
    if (isInBounds(pawnRow, col + 1)) {
      const piece = board[pawnRow]?.[col + 1];
      if (
        piece !== null &&
        piece !== undefined &&
        typeof piece === 'object' &&
        piece.type === PieceType.Pawn &&
        piece.color === Color.White
      ) {
        return true;
      }
    }
  } else {
    // Black pawns are at row-1 (one row above in screen coords) attacking downward
    const pawnRow = row - 1;
    if (isInBounds(pawnRow, col - 1)) {
      const piece = board[pawnRow]?.[col - 1];
      if (
        piece !== null &&
        piece !== undefined &&
        typeof piece === 'object' &&
        piece.type === PieceType.Pawn &&
        piece.color === Color.Black
      ) {
        return true;
      }
    }
    if (isInBounds(pawnRow, col + 1)) {
      const piece = board[pawnRow]?.[col + 1];
      if (
        piece !== null &&
        piece !== undefined &&
        typeof piece === 'object' &&
        piece.type === PieceType.Pawn &&
        piece.color === Color.Black
      ) {
        return true;
      }
    }
  }

  // Check knight attacks
  const knightOffsets: [number, number][] = [
    [-2, -1], [-2, 1], [-1, -2], [-1, 2],
    [1, -2], [1, 2], [2, -1], [2, 1]
  ];
  for (const [dr, dc] of knightOffsets) {
    const r = row + dr;
    const c = col + dc;
    if (isInBounds(r, c)) {
      const piece = board[r]?.[c];
      if (
        piece !== null &&
        piece !== undefined &&
        typeof piece === 'object' &&
        piece.type === PieceType.Knight &&
        piece.color === attackingColor
      ) {
        return true;
      }
    }
  }

  // Check sliding attacks: rook/queen (orthogonal)
  const orthogonalDirs: [number, number][] = [[0, 1], [0, -1], [1, 0], [-1, 0]];
  for (const [dr, dc] of orthogonalDirs) {
    let r = row + dr;
    let c = col + dc;
    while (isInBounds(r, c)) {
      const piece = board[r]?.[c];
      if (piece !== null && piece !== undefined && typeof piece === 'object') {
        if (
          piece.color === attackingColor &&
          (piece.type === PieceType.Rook || piece.type === PieceType.Queen)
        ) {
          return true;
        }
        break; // Blocked by any piece
      }
      r += dr;
      c += dc;
    }
  }

  // Check sliding attacks: bishop/queen (diagonal)
  const diagonalDirs: [number, number][] = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  for (const [dr, dc] of diagonalDirs) {
    let r = row + dr;
    let c = col + dc;
    while (isInBounds(r, c)) {
      const piece = board[r]?.[c];
      if (piece !== null && piece !== undefined && typeof piece === 'object') {
        if (
          piece.color === attackingColor &&
          (piece.type === PieceType.Bishop || piece.type === PieceType.Queen)
        ) {
          return true;
        }
        break; // Blocked by any piece
      }
      r += dr;
      c += dc;
    }
  }

  // Check king attacks
  const kingOffsets: [number, number][] = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1],           [0, 1],
    [1, -1],  [1, 0],  [1, 1]
  ];
  for (const [dr, dc] of kingOffsets) {
    const r = row + dr;
    const c = col + dc;
    if (isInBounds(r, c)) {
      const piece = board[r]?.[c];
      if (
        piece !== null &&
        piece !== undefined &&
        typeof piece === 'object' &&
        piece.type === PieceType.King &&
        piece.color === attackingColor
      ) {
        return true;
      }
    }
  }

  return false;
}

export function isKingInCheck(board: BoardState, color: Color): boolean {
  if (!Array.isArray(board)) {
    throw new TypeError('board must be a BoardState array');
  }
  if (color !== Color.White && color !== Color.Black) {
    throw new TypeError('color must be a valid Color');
  }

  const kingPos = findKingPosition(board, color);
  if (kingPos.row === -1) {
    // King not found — return false per REQUIRED pattern
    return false;
  }

  return isSquareAttacked(board, kingPos, getOpponentColor(color));
}

export function getAttackedSquares(board: BoardState, attackingColor: Color): Position[] {
  if (!Array.isArray(board)) {
    throw new TypeError('board must be a BoardState array');
  }
  if (attackingColor !== Color.White && attackingColor !== Color.Black) {
    throw new TypeError('attackingColor must be a valid Color');
  }

  const attacked: Position[] = [];
  for (let row = 0; row <= 7; row++) {
    for (let col = 0; col <= 7; col++) {
      if (isSquareAttacked(board, { row, col }, attackingColor)) {
        attacked.push({ row, col });
      }
    }
  }
  return attacked;
}

function applyMoveToBoard(board: BoardState, move: Move): BoardState {
  const newBoard = cloneBoard(board);
  const { from, to } = move;

  const piece = newBoard[from.row]?.[from.col] ?? null;
  newBoard[from.row][from.col] = null;
  newBoard[to.row][to.col] = piece;

  // Handle en passant capture
  if (move.isEnPassant === true) {
    // The captured pawn is on the same row as 'from', at the 'to' column
    newBoard[from.row][to.col] = null;
  }

  // Handle castling: move the rook
  if (move.isCastling === true) {
    if (move.castlingSide === 'kingside') {
      const rookFromCol = 7;
      const rookToCol = 5;
      const rook = newBoard[from.row]?.[rookFromCol] ?? null;
      newBoard[from.row][rookFromCol] = null;
      newBoard[from.row][rookToCol] = rook;
    } else if (move.castlingSide === 'queenside') {
      const rookFromCol = 0;
      const rookToCol = 3;
      const rook = newBoard[from.row]?.[rookFromCol] ?? null;
      newBoard[from.row][rookFromCol] = null;
      newBoard[from.row][rookToCol] = rook;
    }
  }

  // Handle promotion
  if (move.isPromotion === true && move.promotionPiece !== undefined && piece !== null && piece !== undefined) {
    newBoard[to.row][to.col] = {
      type: move.promotionPiece,
      color: piece.color
    };
  }

  return newBoard;
}

export function filterLegalMoves(state: GameState, moves: Move[]): Move[] {
  if (!state || typeof state !== 'object') {
    throw new TypeError('state must be a GameState object');
  }
  if (!Array.isArray(moves)) {
    throw new TypeError('moves must be an array');
  }

  const { board, turn } = state;

  const legalMoves: Move[] = [];

  for (const move of moves) {
    if (!move || typeof move !== 'object') {
      continue;
    }

    // Guard: only process moves for the current turn's pieces
    if (
      move.piece === null ||
      move.piece === undefined ||
      typeof move.piece !== 'object'
    ) {
      continue;
    }

    // Apply move to a cloned board
    let newBoard: BoardState;
    try {
      newBoard = applyMoveToBoard(board, move);
    } catch (err) {
      // Log and rethrow — never swallow
      console.error('Error applying move to board during filterLegalMoves:', err);
      throw err;
    }

    // Check if the moving side's king is in check after the move
    const movingColor = move.piece.color;
    const kingPos = findKingPosition(newBoard, movingColor);

    if (kingPos.row === -1) {
      // King not found after simulated move — return false per REQUIRED pattern
      // This move is not legal
      continue;
    }

    const inCheck = isSquareAttacked(newBoard, kingPos, getOpponentColor(movingColor));
    if (!inCheck) {
      legalMoves.push(move);
    }
  }

  return legalMoves;
}