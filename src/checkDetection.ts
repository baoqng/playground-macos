// bloom-deps:
import { Board, Position, PieceColor, Move, CastlingRights, Piece, PieceType } from './types';
import { getPseudoLegalMoves } from './moveGeneration';
import { getEnPassantMoves, getCastlingMoves, markPromotionMoves } from './specialMoves';

function cloneBoard(board: Board): Board {
  return board.map(row => row.map(cell => (cell ? { ...cell } : null)));
}

function applyMoveToBoard(board: Board, move: Move): Board {
  const newBoard = cloneBoard(board);
  const { from, to } = move;

  const piece = newBoard[from.row][from.col];
  newBoard[to.row][to.col] = piece;
  newBoard[from.row][from.col] = null;

  if (move.isEnPassant) {
    const capturedPawnRow = from.row;
    const capturedPawnCol = to.col;
    newBoard[capturedPawnRow][capturedPawnCol] = null;
  }

  if (move.isCastling && piece && piece.type === 'king') {
    const isKingside = to.col > from.col;
    const rookFromCol = isKingside ? 7 : 0;
    const rookToCol = isKingside ? 5 : 3;
    const rook = newBoard[from.row][rookFromCol];
    newBoard[from.row][rookToCol] = rook;
    newBoard[from.row][rookFromCol] = null;
  }

  if (move.isPromotion && piece) {
    const promotionPiece: PieceType = move.promotionPiece ?? 'queen';
    newBoard[to.row][to.col] = { type: promotionPiece, color: piece.color };
  }

  return newBoard;
}

export function findKingPosition(board: Board, color: PieceColor): Position {
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const cell = board[row][col];
      if (cell !== null && typeof cell === 'object') {
        if (cell.type === 'king' && cell.color === color) {
          return { row, col };
        }
      }
    }
  }
  throw new Error(`King not found for color: ${color}`);
}

export function isSquareAttacked(board: Board, position: Position, byColor: PieceColor): boolean {
  const { row, col } = position;

  // Check pawn attacks
  // White pawns attack upward (from higher row numbers toward row 0)
  // Black pawns attack downward (from lower row numbers toward row 7)
  // Pawn attack source row: White = row+1, Black = row-1
  if (byColor === 'white') {
    const pawnSourceRow = row + 1;
    if (pawnSourceRow >= 0 && pawnSourceRow <= 7) {
      for (const pawnCol of [col - 1, col + 1]) {
        if (pawnCol >= 0 && pawnCol <= 7) {
          const cell = board[pawnSourceRow][pawnCol];
          if (cell !== null && typeof cell === 'object') {
            if (cell.type === 'pawn' && cell.color === 'white') {
              return true;
            }
          }
        }
      }
    }
  } else {
    const pawnSourceRow = row - 1;
    if (pawnSourceRow >= 0 && pawnSourceRow <= 7) {
      for (const pawnCol of [col - 1, col + 1]) {
        if (pawnCol >= 0 && pawnCol <= 7) {
          const cell = board[pawnSourceRow][pawnCol];
          if (cell !== null && typeof cell === 'object') {
            if (cell.type === 'pawn' && cell.color === 'black') {
              return true;
            }
          }
        }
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
    if (r >= 0 && r <= 7 && c >= 0 && c <= 7) {
      const cell = board[r][c];
      if (cell !== null && typeof cell === 'object') {
        if (cell.type === 'knight' && cell.color === byColor) {
          return true;
        }
      }
    }
  }

  // Check sliding pieces: rook/queen (straight lines)
  const straightDirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  for (const [dr, dc] of straightDirs) {
    let r = row + dr;
    let c = col + dc;
    while (r >= 0 && r <= 7 && c >= 0 && c <= 7) {
      const cell = board[r][c];
      if (cell !== null && typeof cell === 'object') {
        if (cell.color === byColor && (cell.type === 'rook' || cell.type === 'queen')) {
          return true;
        }
        break;
      }
      r += dr;
      c += dc;
    }
  }

  // Check sliding pieces: bishop/queen (diagonals)
  const diagDirs = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  for (const [dr, dc] of diagDirs) {
    let r = row + dr;
    let c = col + dc;
    while (r >= 0 && r <= 7 && c >= 0 && c <= 7) {
      const cell = board[r][c];
      if (cell !== null && typeof cell === 'object') {
        if (cell.color === byColor && (cell.type === 'bishop' || cell.type === 'queen')) {
          return true;
        }
        break;
      }
      r += dr;
      c += dc;
    }
  }

  // Check king attacks
  const kingDirs = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1],           [0, 1],
    [1, -1],  [1, 0],  [1, 1]
  ];
  for (const [dr, dc] of kingDirs) {
    const r = row + dr;
    const c = col + dc;
    if (r >= 0 && r <= 7 && c >= 0 && c <= 7) {
      const cell = board[r][c];
      if (cell !== null && typeof cell === 'object') {
        if (cell.type === 'king' && cell.color === byColor) {
          return true;
        }
      }
    }
  }

  return false;
}

export function isKingInCheck(board: Board, color: PieceColor): boolean {
  const kingPos = findKingPosition(board, color);
  const opponentColor: PieceColor = color === 'white' ? 'black' : 'white';
  return isSquareAttacked(board, kingPos, opponentColor);
}

export function getLegalMoves(
  board: Board,
  position: Position,
  enPassantTarget: Position | null,
  castlingRights: CastlingRights
): Move[] {
  const piece = board[position.row][position.col];
  if (piece === null || piece === undefined) {
    return [];
  }

  const pieceColor = piece.color;
  const opponentColor: PieceColor = pieceColor === 'white' ? 'black' : 'white';

  // Get pseudo-legal moves from worker 2
  let pseudoLegalMoves: Move[] = [];
  if (typeof getPseudoLegalMoves === 'function') {
    pseudoLegalMoves = getPseudoLegalMoves(board, position, enPassantTarget, castlingRights);
  }

  // Get en passant moves from worker 3
  let enPassantMoves: Move[] = [];
  if (typeof getEnPassantMoves === 'function') {
    enPassantMoves = getEnPassantMoves(board, position, enPassantTarget);
  }

  // Get castling moves from worker 3
  let castlingMoves: Move[] = [];
  if (typeof getCastlingMoves === 'function') {
    castlingMoves = getCastlingMoves(board, pieceColor, castlingRights, isSquareAttacked);
    // Filter castling moves: only include those for the current piece (king at position)
    if (piece.type !== 'king') {
      castlingMoves = [];
    }
  }

  // Merge moves, deduplicating
  const allMoves = mergeMoves(pseudoLegalMoves, enPassantMoves, castlingMoves);

  // Mark promotion moves
  let markedMoves: Move[] = allMoves;
  if (typeof markPromotionMoves === 'function') {
    markedMoves = markPromotionMoves(allMoves, board);
  }

  // Filter moves that leave own king in check
  const legalMoves: Move[] = [];
  for (const move of markedMoves) {
    // Filter castling: king must not be in check, and must not pass through attacked square
    if (move.isCastling) {
      // King must not be currently in check
      if (isKingInCheck(board, pieceColor)) {
        continue;
      }

      // Determine squares king passes through
      const kingFromCol = position.col; // should be 4
      const kingToCol = move.to.col;
      const kingRow = position.row;
      const direction = kingToCol > kingFromCol ? 1 : -1;
      const passThroughCol = kingFromCol + direction;

      // King cannot pass through an attacked square
      if (isSquareAttacked(board, { row: kingRow, col: passThroughCol }, opponentColor)) {
        continue;
      }

      // King cannot end up in check
      const boardAfterMove = applyMoveToBoard(board, move);
      if (isKingInCheck(boardAfterMove, pieceColor)) {
        continue;
      }

      legalMoves.push(move);
      continue;
    }

    // For all other moves, apply the move and check if own king is in check
    const boardAfterMove = applyMoveToBoard(board, move);
    if (!isKingInCheck(boardAfterMove, pieceColor)) {
      legalMoves.push(move);
    }
  }

  return legalMoves;
}

function isSameMove(a: Move, b: Move): boolean {
  return (
    a.from.row === b.from.row &&
    a.from.col === b.from.col &&
    a.to.row === b.to.row &&
    a.to.col === b.to.col &&
    (a.isEnPassant ?? false) === (b.isEnPassant ?? false) &&
    (a.isCastling ?? false) === (b.isCastling ?? false)
  );
}

function mergeMoves(...moveSets: Move[][]): Move[] {
  const result: Move[] = [];
  for (const moves of moveSets) {
    for (const move of moves) {
      const isDuplicate = result.some(existing => isSameMove(existing, move));
      if (!isDuplicate) {
        result.push(move);
      }
    }
  }
  return result;
}