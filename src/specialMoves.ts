// bloom-deps:

import { Board, CastlingRights, Move, MoveType, Piece, PieceType, Position, Square } from './types';
import { getPieceAt, cloneBoard, setPieceAt } from './board';

// Black occupies rows 0-1, White occupies rows 6-7
// Black pawns move in positive row direction (downward index), White pawns move in negative row direction

function isInBounds(row: number, col: number): boolean {
  return row >= 0 && row <= 7 && col >= 0 && col <= 7;
}

function isSquareAttackedByColor(board: Board, position: Position, attackerColor: 'white' | 'black'): boolean {
  const { row, col } = position;

  // Check pawn attacks (special-case pawn diagonal attacks)
  // Black pawns move downward (row increases), so they attack from row-1 relative to target
  // White pawns move upward (row decreases), so they attack from row+1 relative to target
  const pawnAttackRow = attackerColor === 'black' ? row - 1 : row + 1;
  for (const pawnCol of [col - 1, col + 1]) {
    if (isInBounds(pawnAttackRow, pawnCol)) {
      const sq = getPieceAt(board, { row: pawnAttackRow, col: pawnCol });
      if (sq && sq.color === attackerColor && sq.type === 'pawn') {
        return true;
      }
    }
  }

  // Check knight attacks
  const knightMoves = [
    [-2, -1], [-2, 1], [-1, -2], [-1, 2],
    [1, -2], [1, 2], [2, -1], [2, 1]
  ];
  for (const [dr, dc] of knightMoves) {
    const r = row + dr;
    const c = col + dc;
    if (isInBounds(r, c)) {
      const sq = getPieceAt(board, { row: r, col: c });
      if (sq && sq.color === attackerColor && sq.type === 'knight') {
        return true;
      }
    }
  }

  // Check sliding pieces (rook/queen for straight, bishop/queen for diagonal)
  const straightDirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  for (const [dr, dc] of straightDirs) {
    let r = row + dr;
    let c = col + dc;
    while (isInBounds(r, c)) {
      const sq = getPieceAt(board, { row: r, col: c });
      if (sq) {
        if (sq.color === attackerColor && (sq.type === 'rook' || sq.type === 'queen')) {
          return true;
        }
        break;
      }
      r += dr;
      c += dc;
    }
  }

  const diagonalDirs = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  for (const [dr, dc] of diagonalDirs) {
    let r = row + dr;
    let c = col + dc;
    while (isInBounds(r, c)) {
      const sq = getPieceAt(board, { row: r, col: c });
      if (sq) {
        if (sq.color === attackerColor && (sq.type === 'bishop' || sq.type === 'queen')) {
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
    [1, -1],  [1, 0],  [1, 1]
  ];
  for (const [dr, dc] of kingMoves) {
    const r = row + dr;
    const c = col + dc;
    if (isInBounds(r, c)) {
      const sq = getPieceAt(board, { row: r, col: c });
      if (sq && sq.color === attackerColor && sq.type === 'king') {
        return true;
      }
    }
  }

  return false;
}

export function getCastlingMoves(
  board: Board,
  position: Position,
  castlingRights: CastlingRights
): Move[] {
  const moves: Move[] = [];
  const piece = getPieceAt(board, position);

  if (!piece || piece.type !== 'king') {
    return moves;
  }

  const { color } = piece;
  // Black king starts at row 0, White king starts at row 7
  const kingRow = color === 'white' ? 7 : 0;
  const kingCol = 4;

  // King must be on its starting square
  if (position.row !== kingRow || position.col !== kingCol) {
    return moves;
  }

  const opponentColor = color === 'white' ? 'black' : 'white';

  // King must not currently be in check
  if (isSquareAttackedByColor(board, position, opponentColor)) {
    return moves;
  }

  // Kingside castling
  const kingsideRight = color === 'white' ? castlingRights.whiteKingside : castlingRights.blackKingside;
  if (kingsideRight) {
    const rookCol = 7;
    const rookPiece = getPieceAt(board, { row: kingRow, col: rookCol });
    if (rookPiece && rookPiece.type === 'rook' && rookPiece.color === color) {
      // Check squares between king and rook are empty (cols 5 and 6)
      const sq5 = getPieceAt(board, { row: kingRow, col: 5 });
      const sq6 = getPieceAt(board, { row: kingRow, col: 6 });
      if (!sq5 && !sq6) {
        // Check king doesn't pass through attacked squares
        const passThrough5 = isSquareAttackedByColor(board, { row: kingRow, col: 5 }, opponentColor);
        const passThrough6 = isSquareAttackedByColor(board, { row: kingRow, col: 6 }, opponentColor);
        if (!passThrough5 && !passThrough6) {
          moves.push({
            from: { row: kingRow, col: kingCol },
            to: { row: kingRow, col: 6 },
            piece,
            moveType: 'castleKingside'
          });
        }
      }
    }
  }

  // Queenside castling
  const queensideRight = color === 'white' ? castlingRights.whiteQueenside : castlingRights.blackQueenside;
  if (queensideRight) {
    const rookCol = 0;
    const rookPiece = getPieceAt(board, { row: kingRow, col: rookCol });
    if (rookPiece && rookPiece.type === 'rook' && rookPiece.color === color) {
      // Check squares between king and rook are empty (cols 1, 2, and 3)
      const sq1 = getPieceAt(board, { row: kingRow, col: 1 });
      const sq2 = getPieceAt(board, { row: kingRow, col: 2 });
      const sq3 = getPieceAt(board, { row: kingRow, col: 3 });
      if (!sq1 && !sq2 && !sq3) {
        // Check king doesn't pass through attacked squares (cols 2 and 3)
        const passThrough3 = isSquareAttackedByColor(board, { row: kingRow, col: 3 }, opponentColor);
        const passThrough2 = isSquareAttackedByColor(board, { row: kingRow, col: 2 }, opponentColor);
        if (!passThrough3 && !passThrough2) {
          moves.push({
            from: { row: kingRow, col: kingCol },
            to: { row: kingRow, col: 2 },
            piece,
            moveType: 'castleQueenside'
          });
        }
      }
    }
  }

  return moves;
}

export function getEnPassantMoves(
  board: Board,
  position: Position,
  enPassantTarget: Position | null
): Move[] {
  const moves: Move[] = [];

  if (!enPassantTarget) {
    return moves;
  }

  const piece = getPieceAt(board, position);
  if (!piece || piece.type !== 'pawn') {
    return moves;
  }

  const { color } = piece;
  // Black pawns are on rows 0-1 and move downward (row increases)
  // White pawns are on rows 6-7 and move upward (row decreases)
  // En passant: pawn must be on correct row (5th rank from their start)
  // White pawns start row 6, en passant occurs when on row 3
  // Black pawns start row 1, en passant occurs when on row 4
  const enPassantRow = color === 'white' ? 3 : 4;

  if (position.row !== enPassantRow) {
    return moves;
  }

  // The pawn must be adjacent (same row, col ±1) to the en passant target column
  if (Math.abs(position.col - enPassantTarget.col) !== 1) {
    return moves;
  }

  // The en passant target square row must match where the pawn moves to
  // White moves up (row decreases): target row should be row - 1 = 2
  // Black moves down (row increases): target row should be row + 1 = 5
  const direction = color === 'white' ? -1 : 1;
  const expectedTargetRow = position.row + direction;

  if (enPassantTarget.row !== expectedTargetRow) {
    return moves;
  }

  // The captured pawn is on the same row as the capturing pawn, at the target column
  const capturedPawnPos: Position = { row: position.row, col: enPassantTarget.col };
  const capturedPawn = getPieceAt(board, capturedPawnPos);

  if (!capturedPawn || capturedPawn.type !== 'pawn' || capturedPawn.color === color) {
    return moves;
  }

  moves.push({
    from: { row: position.row, col: position.col },
    to: enPassantTarget,
    piece,
    capturedPiece: capturedPawn,
    moveType: 'enPassant'
  });

  return moves;
}

export function isPromotionMove(piece: Piece, to: Position): boolean {
  if (piece.type !== 'pawn') {
    return false;
  }

  // White pawns promote at row 0, Black pawns promote at row 7
  if (piece.color === 'white' && to.row === 0) {
    return true;
  }
  if (piece.color === 'black' && to.row === 7) {
    return true;
  }

  return false;
}

export function updateCastlingRights(
  castlingRights: CastlingRights,
  move: Move
): CastlingRights {
  const updated: CastlingRights = { ...castlingRights };

  const { piece, from, to } = move;

  // If king moves, remove all castling rights for that color
  if (piece.type === 'king') {
    if (piece.color === 'white') {
      updated.whiteKingside = false;
      updated.whiteQueenside = false;
    } else {
      updated.blackKingside = false;
      updated.blackQueenside = false;
    }
  }

  // If a rook moves from its starting square, remove that side's castling right
  if (piece.type === 'rook') {
    if (piece.color === 'white') {
      // White rooks start at row 7
      if (from.row === 7 && from.col === 7) {
        updated.whiteKingside = false;
      }
      if (from.row === 7 && from.col === 0) {
        updated.whiteQueenside = false;
      }
    } else {
      // Black rooks start at row 0
      if (from.row === 0 && from.col === 7) {
        updated.blackKingside = false;
      }
      if (from.row === 0 && from.col === 0) {
        updated.blackQueenside = false;
      }
    }
  }

  // If a rook is captured on its starting square, remove that side's castling right
  if (move.capturedPiece && move.capturedPiece.type === 'rook') {
    const capturedColor = move.capturedPiece.color;
    if (capturedColor === 'white') {
      if (to.row === 7 && to.col === 7) {
        updated.whiteKingside = false;
      }
      if (to.row === 7 && to.col === 0) {
        updated.whiteQueenside = false;
      }
    } else {
      if (to.row === 0 && to.col === 7) {
        updated.blackKingside = false;
      }
      if (to.row === 0 && to.col === 0) {
        updated.blackQueenside = false;
      }
    }
  }

  return updated;
}

export function getPromotionMoves(board: Board, position: Position): Move[] {
  const moves: Move[] = [];
  const piece = getPieceAt(board, position);

  if (!piece || piece.type !== 'pawn') {
    return moves;
  }

  const { color } = piece;
  // White pawns (rows 6-7) move upward (row decreases), promote at row 0
  // Black pawns (rows 0-1) move downward (row increases), promote at row 7
  const direction = color === 'white' ? -1 : 1;
  const promotionRow = color === 'white' ? 0 : 7;

  const nextRow = position.row + direction;

  // Check if pawn is one step away from promotion
  if (nextRow !== promotionRow) {
    return moves;
  }

  const promotionPieces: PieceType[] = ['queen', 'rook', 'bishop', 'knight'];

  // Forward move
  if (isInBounds(nextRow, position.col)) {
    const forwardSquare = getPieceAt(board, { row: nextRow, col: position.col });
    if (!forwardSquare) {
      for (const promotionPiece of promotionPieces) {
        moves.push({
          from: { row: position.row, col: position.col },
          to: { row: nextRow, col: position.col },
          piece,
          moveType: 'promotion',
          promotionPiece
        });
      }
    }
  }

  // Diagonal captures with promotion
  for (const colOffset of [-1, 1]) {
    const captureCol = position.col + colOffset;
    if (isInBounds(nextRow, captureCol)) {
      const captureSquare = getPieceAt(board, { row: nextRow, col: captureCol });
      if (captureSquare && captureSquare.color !== color) {
        for (const promotionPiece of promotionPieces) {
          moves.push({
            from: { row: position.row, col: position.col },
            to: { row: nextRow, col: captureCol },
            piece,
            capturedPiece: captureSquare,
            moveType: 'promotion',
            promotionPiece
          });
        }
      }
    }
  }

  return moves;
}