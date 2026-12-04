import {
  Board,
  Color,
  GameContext,
  Move,
  Piece,
  PieceType,
  Position,
} from './types';
import { getPseudoLegalMoves } from './moveGeneration';
import { getEnPassantMoves, getCastlingMoves } from './specialMoves';

function isInBounds(row: number, col: number): boolean {
  return row >= 0 && row <= 7 && col >= 0 && col <= 7;
}

function applyMoveToBoard(board: Board, move: Move): Board {
  const newBoard: Board = board.map((row) => row.slice());
  const { from, to } = move;

  const piece = newBoard[from.row][from.col];
  newBoard[to.row][to.col] = piece;
  newBoard[from.row][from.col] = null;

  if (move.enPassant) {
    const capturedPawnRow = from.row;
    const capturedPawnCol = to.col;
    newBoard[capturedPawnRow][capturedPawnCol] = null;
  }

  if (move.castling === 'kingside') {
    const rookFromCol = 7;
    const rookToCol = 5;
    const rook = newBoard[from.row][rookFromCol];
    newBoard[from.row][rookToCol] = rook;
    newBoard[from.row][rookFromCol] = null;
  } else if (move.castling === 'queenside') {
    const rookFromCol = 0;
    const rookToCol = 3;
    const rook = newBoard[from.row][rookFromCol];
    newBoard[from.row][rookToCol] = rook;
    newBoard[from.row][rookFromCol] = null;
  }

  if (move.promotion && piece) {
    newBoard[to.row][to.col] = { type: move.promotion, color: piece.color };
  }

  return newBoard;
}

export function isSquareAttacked(
  board: Board,
  pos: Position,
  byColor: Color
): boolean {
  const { row, col } = pos;

  // Check pawn attacks
  // White pawns move up (decreasing row index), so a white pawn at (r, c) attacks (r-1, c-1) and (r-1, c+1).
  // Black pawns move down (increasing row index), so a black pawn at (r, c) attacks (r+1, c-1) and (r+1, c+1).
  // To check if pos is attacked by a pawn of byColor:
  //   - If byColor is White: check for white pawns at (row+1, col-1) and (row+1, col+1)
  //     because white pawns attack upward (row-1 from their position).
  //   - If byColor is Black: check for black pawns at (row-1, col-1) and (row-1, col+1)
  //     because black pawns attack downward (row+1 from their position).
  const pawnSourceRow = byColor === Color.White ? row + 1 : row - 1;
  for (const pawnCol of [col - 1, col + 1]) {
    if (isInBounds(pawnSourceRow, pawnCol)) {
      const p = board[pawnSourceRow][pawnCol];
      if (p && p.color === byColor && p.type === PieceType.Pawn) {
        return true;
      }
    }
  }

  // Check knight attacks
  const knightMoves = [
    [-2, -1], [-2, 1], [-1, -2], [-1, 2],
    [1, -2], [1, 2], [2, -1], [2, 1],
  ];
  for (const [dr, dc] of knightMoves) {
    const r = row + dr;
    const c = col + dc;
    if (isInBounds(r, c)) {
      const p = board[r][c];
      if (p && p.color === byColor && p.type === PieceType.Knight) {
        return true;
      }
    }
  }

  // Check rook/queen attacks (straight lines)
  const straightDirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  for (const [dr, dc] of straightDirs) {
    let r = row + dr;
    let c = col + dc;
    while (isInBounds(r, c)) {
      const p = board[r][c];
      if (p) {
        if (
          p.color === byColor &&
          (p.type === PieceType.Rook || p.type === PieceType.Queen)
        ) {
          return true;
        }
        break;
      }
      r += dr;
      c += dc;
    }
  }

  // Check bishop/queen attacks (diagonals)
  const diagDirs = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  for (const [dr, dc] of diagDirs) {
    let r = row + dr;
    let c = col + dc;
    while (isInBounds(r, c)) {
      const p = board[r][c];
      if (p) {
        if (
          p.color === byColor &&
          (p.type === PieceType.Bishop || p.type === PieceType.Queen)
        ) {
          return true;
        }
        break;
      }
      r += dr;
      c += dc;
    }
  }

  // Check king attacks
  const kingMoves = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1],           [0, 1],
    [1, -1],  [1, 0],  [1, 1],
  ];
  for (const [dr, dc] of kingMoves) {
    const r = row + dr;
    const c = col + dc;
    if (isInBounds(r, c)) {
      const p = board[r][c];
      if (p && p.color === byColor && p.type === PieceType.King) {
        return true;
      }
    }
  }

  return false;
}

export function isKingInCheck(board: Board, color: Color): boolean {
  let kingPos: Position | null = null;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (p && p.type === PieceType.King && p.color === color) {
        kingPos = { row: r, col: c };
        break;
      }
    }
    if (kingPos) break;
  }

  if (!kingPos) {
    return false;
  }

  const opponentColor = color === Color.White ? Color.Black : Color.White;
  return isSquareAttacked(board, kingPos, opponentColor);
}

export function getLegalMoves(
  board: Board,
  position: Position,
  gameContext: GameContext
): Move[] {
  const { row, col } = position;
  const piece = board[row][col];

  if (!piece) {
    return [];
  }

  if (piece.color !== gameContext.currentTurn) {
    return [];
  }

  const { castlingRights, enPassantTarget } = gameContext;

  const pseudoLegalPositions = getPseudoLegalMoves(board, position);

  const pseudoLegalMoves: Move[] = pseudoLegalPositions.map((to) => {
    const captured = board[to.row][to.col] ?? undefined;
    const move: Move = {
      from: { row, col },
      to,
      captured,
    };

    if (
      piece.type === PieceType.Pawn &&
      (to.row === 0 || to.row === 7)
    ) {
      move.promotion = PieceType.Queen;
    }

    return move;
  });

  const enPassantMoves = getEnPassantMoves(board, position, enPassantTarget);

  const castlingMoves =
    piece.type === PieceType.King
      ? getCastlingMoves(board, piece.color, castlingRights, isSquareAttacked)
      : [];

  const allMoves = [...pseudoLegalMoves, ...enPassantMoves, ...castlingMoves];

  const legalMoves = allMoves.filter((move) => {
    const boardAfterMove = applyMoveToBoard(board, move);
    return !isKingInCheck(boardAfterMove, piece.color);
  });

  return legalMoves;
}

export function getAllLegalMoves(
  board: Board,
  color: Color,
  gameContext: GameContext
): Move[] {
  const contextForColor: GameContext = {
    ...gameContext,
    currentTurn: color,
  };

  const allMoves: Move[] = [];

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (piece && piece.color === color) {
        const moves = getLegalMoves(board, { row: r, col: c }, contextForColor);
        allMoves.push(...moves);
      }
    }
  }

  return allMoves;
}