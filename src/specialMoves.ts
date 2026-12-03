import {
  Board,
  CastlingRights,
  GameState,
  Move,
  MoveType,
  Piece,
  PieceColor,
  PieceType,
  Position,
} from './types';

import {
  cloneBoard,
  findKing,
  getPiece,
  isInBounds,
  setPiece,
} from './board';

import {
  isSquareAttackedBy,
  getCandidateMoves,
} from './moveGeneration';

function isKingInCheckAfterMove(board: Board, move: Move, color: PieceColor): boolean {
  let newBoard = cloneBoard(board);
  newBoard = setPiece(newBoard, move.to, move.piece);
  newBoard = setPiece(newBoard, move.from, null);

  if (move.moveType === MoveType.EnPassant) {
    const captureRow = move.from.row;
    const captureCol = move.to.col;
    newBoard = setPiece(newBoard, { row: captureRow, col: captureCol }, null);
  }

  const kingPos = findKing(newBoard, color);
  if (!kingPos) return false;

  const opponentColor = color === PieceColor.White ? PieceColor.Black : PieceColor.White;
  return isSquareAttackedBy(newBoard, kingPos, opponentColor);
}

export function getCastlingMoves(
  board: Board,
  color: PieceColor,
  castlingRights: CastlingRights
): Move[] {
  const moves: Move[] = [];

  const kingRow = color === PieceColor.White ? 7 : 0;
  const kingCol = 4;

  const kingPos: Position = { row: kingRow, col: kingCol };
  const king = getPiece(board, kingPos);

  if (!king || king.type !== PieceType.King || king.color !== color) {
    return moves;
  }

  const opponentColor = color === PieceColor.White ? PieceColor.Black : PieceColor.White;

  if (isSquareAttackedBy(board, kingPos, opponentColor)) {
    return moves;
  }

  const kingsideRight =
    color === PieceColor.White ? castlingRights.whiteKingside : castlingRights.blackKingside;

  if (kingsideRight) {
    const f1: Position = { row: kingRow, col: 5 };
    const g1: Position = { row: kingRow, col: 6 };
    const rookPos: Position = { row: kingRow, col: 7 };

    const rook = getPiece(board, rookPos);
    const f1Empty = getPiece(board, f1) === null;
    const g1Empty = getPiece(board, g1) === null;

    if (
      rook &&
      rook.type === PieceType.Rook &&
      rook.color === color &&
      f1Empty &&
      g1Empty &&
      !isSquareAttackedBy(board, f1, opponentColor) &&
      !isSquareAttackedBy(board, g1, opponentColor)
    ) {
      const castleMove: Move = {
        from: kingPos,
        to: g1,
        piece: king,
        moveType: MoveType.CastleKingside,
      };

      if (!isKingInCheckAfterMove(board, castleMove, color)) {
        moves.push(castleMove);
      }
    }
  }

  const queensideRight =
    color === PieceColor.White ? castlingRights.whiteQueenside : castlingRights.blackQueenside;

  if (queensideRight) {
    const d1: Position = { row: kingRow, col: 3 };
    const c1: Position = { row: kingRow, col: 2 };
    const b1: Position = { row: kingRow, col: 1 };
    const rookPos: Position = { row: kingRow, col: 0 };

    const rook = getPiece(board, rookPos);
    const d1Empty = getPiece(board, d1) === null;
    const c1Empty = getPiece(board, c1) === null;
    const b1Empty = getPiece(board, b1) === null;

    if (
      rook &&
      rook.type === PieceType.Rook &&
      rook.color === color &&
      d1Empty &&
      c1Empty &&
      b1Empty &&
      !isSquareAttackedBy(board, d1, opponentColor) &&
      !isSquareAttackedBy(board, c1, opponentColor)
    ) {
      const castleMove: Move = {
        from: kingPos,
        to: c1,
        piece: king,
        moveType: MoveType.CastleQueenside,
      };

      if (!isKingInCheckAfterMove(board, castleMove, color)) {
        moves.push(castleMove);
      }
    }
  }

  return moves;
}

export function getEnPassantMoves(
  board: Board,
  pos: Position,
  color: PieceColor,
  enPassantTarget: Position | null
): Move[] {
  const moves: Move[] = [];

  if (!enPassantTarget) {
    return moves;
  }

  const piece = getPiece(board, pos);
  if (!piece || piece.type !== PieceType.Pawn || piece.color !== color) {
    return moves;
  }

  const enPassantRow = color === PieceColor.White ? 3 : 4;
  if (pos.row !== enPassantRow) {
    return moves;
  }

  const colDiff = Math.abs(pos.col - enPassantTarget.col);
  const rowDiff = enPassantTarget.row - pos.row;

  const expectedRowDiff = color === PieceColor.White ? -1 : 1;

  if (colDiff !== 1 || rowDiff !== expectedRowDiff) {
    return moves;
  }

  const capturedPawnRow = pos.row;
  const capturedPawnCol = enPassantTarget.col;
  const capturedPawn = getPiece(board, { row: capturedPawnRow, col: capturedPawnCol });

  if (
    !capturedPawn ||
    capturedPawn.type !== PieceType.Pawn ||
    capturedPawn.color === color
  ) {
    return moves;
  }

  const enPassantMove: Move = {
    from: pos,
    to: enPassantTarget,
    piece,
    moveType: MoveType.EnPassant,
    capturedPiece: capturedPawn,
  };

  if (!isKingInCheckAfterMove(board, enPassantMove, color)) {
    moves.push(enPassantMove);
  }

  return moves;
}

export function getPromotionMoves(board: Board, pos: Position, color: PieceColor): Move[] {
  const moves: Move[] = [];

  const piece = getPiece(board, pos);
  if (!piece || piece.type !== PieceType.Pawn || piece.color !== color) {
    return moves;
  }

  const promotionRow = color === PieceColor.White ? 0 : 7;
  const direction = color === PieceColor.White ? -1 : 1;
  const nextRow = pos.row + direction;

  if (nextRow !== promotionRow) {
    return moves;
  }

  const promotionPieces: PieceType[] = [
    PieceType.Queen,
    PieceType.Rook,
    PieceType.Bishop,
    PieceType.Knight,
  ];

  const forwardPos: Position = { row: promotionRow, col: pos.col };
  if (!isInBounds(forwardPos)) {
    return moves;
  }

  const forwardPiece = getPiece(board, forwardPos);
  if (forwardPiece === null) {
    for (const promoPiece of promotionPieces) {
      const promoMove: Move = {
        from: pos,
        to: forwardPos,
        piece,
        moveType: MoveType.PawnPromotion,
        promotionPiece: promoPiece,
      };

      if (!isKingInCheckAfterMove(board, promoMove, color)) {
        moves.push(promoMove);
      }
    }
  }

  const captureOffsets = [-1, 1];
  for (const offset of captureOffsets) {
    const capturePos: Position = { row: promotionRow, col: pos.col + offset };
    if (!isInBounds(capturePos)) continue;

    const targetPiece = getPiece(board, capturePos);
    if (!targetPiece || targetPiece.color === color) continue;

    for (const promoPiece of promotionPieces) {
      const promoMove: Move = {
        from: pos,
        to: capturePos,
        piece,
        moveType: MoveType.PawnPromotion,
        capturedPiece: targetPiece,
        promotionPiece: promoPiece,
      };

      if (!isKingInCheckAfterMove(board, promoMove, color)) {
        moves.push(promoMove);
      }
    }
  }

  return moves;
}

export function getSpecialMoves(gameState: GameState, pos: Position): Move[] {
  const { board, currentTurn, castlingRights, enPassantTarget } = gameState;

  const piece = getPiece(board, pos);
  if (!piece || piece.color !== currentTurn) {
    return [];
  }

  const specialMoves: Move[] = [];

  if (piece.type === PieceType.King) {
    const castlingMoves = getCastlingMoves(board, currentTurn, castlingRights);
    specialMoves.push(...castlingMoves);
  }

  if (piece.type === PieceType.Pawn) {
    const enPassantMoves = getEnPassantMoves(board, pos, currentTurn, enPassantTarget);
    specialMoves.push(...enPassantMoves);

    const promotionMoves = getPromotionMoves(board, pos, currentTurn);
    specialMoves.push(...promotionMoves);
  }

  return specialMoves;
}