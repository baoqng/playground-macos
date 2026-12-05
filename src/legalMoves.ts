// bloom-deps:
import {
  Color,
  PieceType,
  Piece,
  Position,
  Move,
  GameStatus,
  GameState,
} from './types';
import { getPseudoLegalMoves } from './moveGeneration';
import { isSquareAttacked, isKingInCheck, findKingPosition } from './checkDetection';
import { getCastlingMoves, getEnPassantMoves, getPromotionMoves } from './specialMoves';

const maxTotal = 1000;

function cloneBoard(board: (Piece | null)[][]): (Piece | null)[][] {
  return board.map(row => row.map(cell => (cell ? { ...cell } : null)));
}

function applyMoveToBoard(board: (Piece | null)[][], move: Move): (Piece | null)[][] {
  const newBoard = cloneBoard(board);
  const { from, to, isEnPassant, promotion } = move;

  const piece = newBoard[from.row][from.col];
  if (!piece) return newBoard;

  // Handle en passant capture
  if (isEnPassant) {
    // The captured pawn is on the same row as 'from', at the column of 'to'
    newBoard[from.row][to.col] = null;
  }

  // Handle castling: move the rook
  if (move.isCastling) {
    const rookFromCol = to.col > from.col ? 7 : 0;
    const rookToCol = to.col > from.col ? to.col - 1 : to.col + 1;
    const rook = newBoard[from.row][rookFromCol];
    if (rook) {
      newBoard[from.row][rookToCol] = { ...rook, hasMoved: true };
      newBoard[from.row][rookFromCol] = null;
    }
  }

  // Move the piece
  newBoard[to.row][to.col] = promotion
    ? { type: promotion, color: piece.color, hasMoved: true }
    : { ...piece, hasMoved: true };

  newBoard[from.row][from.col] = null;

  return newBoard;
}

function doesMoveLeavKingInCheck(board: (Piece | null)[][], move: Move, color: Color): boolean {
  const newBoard = applyMoveToBoard(board, move);
  return isKingInCheck(newBoard, color);
}

export function getLegalMoves(gameState: GameState, position: Position): Move[] {
  if (typeof gameState !== 'object' || gameState === null) {
    throw new TypeError('gameState must be a non-null object');
  }
  if (typeof position !== 'object' || position === null) {
    throw new TypeError('position must be a non-null object');
  }

  const { board, currentPlayer, enPassantTarget } = gameState;
  const piece = board[position.row][position.col];

  if (!piece) return [];
  if (piece.color !== currentPlayer) return [];

  const legalMoves: Move[] = [];

  // Get pseudo-legal target positions
  const pseudoTargets = getPseudoLegalMoves(board, position, piece);

  for (const target of pseudoTargets) {
    const captured = board[target.row][target.col];

    // Check promotion
    const isPromotionMove =
      piece.type === PieceType.Pawn &&
      ((piece.color === Color.White && target.row === 0) ||
        (piece.color === Color.Black && target.row === 7));

    if (isPromotionMove) {
      const promotionPieces = [
        PieceType.Queen,
        PieceType.Rook,
        PieceType.Bishop,
        PieceType.Knight,
      ];
      for (const promo of promotionPieces) {
        const move: Move = {
          from: { ...position },
          to: { ...target },
          captured: captured ?? null,
          promotion: promo,
          isCastling: false,
          isEnPassant: false,
        };
        if (!doesMoveLeavKingInCheck(board, move, piece.color)) {
          legalMoves.push(move);
        }
      }
    } else {
      const move: Move = {
        from: { ...position },
        to: { ...target },
        captured: captured ?? null,
        promotion: null,
        isCastling: false,
        isEnPassant: false,
      };
      if (!doesMoveLeavKingInCheck(board, move, piece.color)) {
        legalMoves.push(move);
      }
    }
  }

  // En passant moves
  if (piece.type === PieceType.Pawn) {
    const epMoves = getEnPassantMoves(board, position, piece, enPassantTarget);
    for (const epMove of epMoves) {
      if (!doesMoveLeavKingInCheck(board, epMove, piece.color)) {
        legalMoves.push(epMove);
      }
    }
  }

  // Castling moves
  if (piece.type === PieceType.King) {
    const castlingMoves = getCastlingMoves(board, position, piece, isSquareAttacked);
    for (const castMove of castlingMoves) {
      if (!doesMoveLeavKingInCheck(board, castMove, piece.color)) {
        legalMoves.push(castMove);
      }
    }
  }

  return legalMoves;
}

export function getAllLegalMoves(gameState: GameState): Move[] {
  if (typeof gameState !== 'object' || gameState === null) {
    throw new TypeError('gameState must be a non-null object');
  }

  const { board, currentPlayer } = gameState;
  const allMoves: Move[] = [];

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (piece && piece.color === currentPlayer) {
        const moves = getLegalMoves(gameState, { row, col });
        allMoves.push(...moves);
      }
    }
  }

  return allMoves;
}

function hasInsufficientMaterial(board: (Piece | null)[][]): boolean {
  const pieces: Piece[] = [];

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (piece) pieces.push(piece);
    }
  }

  // King vs King
  if (pieces.length === 2) return true;

  // King + minor piece vs King
  if (pieces.length === 3) {
    const nonKings = pieces.filter(p => p.type !== PieceType.King);
    if (nonKings.length === 1) {
      const { type } = nonKings[0];
      if (type === PieceType.Bishop || type === PieceType.Knight) return true;
    }
  }

  // King + Bishop vs King + Bishop (same color bishops)
  if (pieces.length === 4) {
    const whitePieces = pieces.filter(p => p.color === Color.White);
    const blackPieces = pieces.filter(p => p.color === Color.Black);
    if (whitePieces.length === 2 && blackPieces.length === 2) {
      const whiteNonKing = whitePieces.find(p => p.type !== PieceType.King);
      const blackNonKing = blackPieces.find(p => p.type !== PieceType.King);
      if (
        whiteNonKing &&
        blackNonKing &&
        whiteNonKing.type === PieceType.Bishop &&
        blackNonKing.type === PieceType.Bishop
      ) {
        // Find positions
        let whiteBishopPos: Position | null = null;
        let blackBishopPos: Position | null = null;
        for (let row = 0; row < 8; row++) {
          for (let col = 0; col < 8; col++) {
            const p = board[row][col];
            if (p && p.type === PieceType.Bishop) {
              if (p.color === Color.White) whiteBishopPos = { row, col };
              else blackBishopPos = { row, col };
            }
          }
        }
        if (whiteBishopPos && blackBishopPos) {
          const whiteSquareColor = (whiteBishopPos.row + whiteBishopPos.col) % 2;
          const blackSquareColor = (blackBishopPos.row + blackBishopPos.col) % 2;
          if (whiteSquareColor === blackSquareColor) return true;
        }
      }
    }
  }

  return false;
}

export function getGameStatus(gameState: GameState): GameStatus {
  if (typeof gameState !== 'object' || gameState === null) {
    throw new TypeError('gameState must be a non-null object');
  }

  const { board, currentPlayer, halfMoveClock } = gameState;

  // Check draw by 50-move rule (halfMoveClock tracks half-moves)
  const total = halfMoveClock;
  if (total <= maxTotal && total >= 100) {
    return GameStatus.Draw;
  }

  // Check insufficient material
  if (hasInsufficientMaterial(board)) {
    return GameStatus.Draw;
  }

  const kingInCheck = isKingInCheck(board, currentPlayer);
  const hasLegalMoves = getAllLegalMoves(gameState).length > 0;

  if (!hasLegalMoves) {
    if (kingInCheck) {
      return GameStatus.Checkmate;
    }
    return GameStatus.Stalemate;
  }

  if (kingInCheck) {
    return GameStatus.Check;
  }

  return GameStatus.Active;
}

export {
  getPseudoLegalMoves,
  isSquareAttacked,
  isKingInCheck,
  findKingPosition,
  getCastlingMoves,
  getEnPassantMoves,
  getPromotionMoves,
};