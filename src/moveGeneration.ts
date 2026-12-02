// bloom-deps:
import { Board, Position, Piece, Move, Square, Color, PieceType } from './types';
import { getPiece, isInBounds } from './board';

export function getCandidateMoves(board: Board, position: Position): Move[] {
  const piece = getPiece(board, position);
  if (!piece) return [];

  switch (piece.type) {
    case 'pawn':
      return getPawnCandidateMoves(board, position, piece);
    case 'rook':
      return getRookCandidateMoves(board, position, piece);
    case 'bishop':
      return getBishopCandidateMoves(board, position, piece);
    case 'queen':
      return getQueenCandidateMoves(board, position, piece);
    case 'knight':
      return getKnightCandidateMoves(board, position, piece);
    case 'king':
      return getKingCandidateMoves(board, position, piece);
    default:
      return [];
  }
}

export function getPawnCandidateMoves(board: Board, position: Position, piece: Piece): Move[] {
  const moves: Move[] = [];
  const { row, col } = position;

  // Black occupies rows 0-1, White occupies rows 6-7
  // Black pawns move in the positive row direction (down), White pawns move in the negative row direction (up)
  const direction = piece.color === 'white' ? -1 : 1;
  const startRow = piece.color === 'white' ? 6 : 1;
  const promotionRow = piece.color === 'white' ? 0 : 7;

  // Single square push
  const oneStep: Position = { row: row + direction, col };
  if (isInBounds(oneStep) && getPiece(board, oneStep) === null) {
    if (oneStep.row === promotionRow) {
      const promotionPieces: PieceType[] = ['queen', 'rook', 'bishop', 'knight'];
      for (const promoPiece of promotionPieces) {
        moves.push({
          from: position,
          to: oneStep,
          piece,
          capturedPiece: null,
          moveType: 'promotion',
          promotionPiece: promoPiece,
        });
      }
    } else {
      moves.push({
        from: position,
        to: oneStep,
        piece,
        capturedPiece: null,
        moveType: 'normal',
      });

      // Double square push from starting row
      if (row === startRow) {
        const twoStep: Position = { row: row + direction * 2, col };
        if (isInBounds(twoStep) && getPiece(board, twoStep) === null) {
          moves.push({
            from: position,
            to: twoStep,
            piece,
            capturedPiece: null,
            moveType: 'normal',
          });
        }
      }
    }
  }

  // Diagonal captures
  const captureCols = [col - 1, col + 1];
  for (const captureCol of captureCols) {
    const capturePos: Position = { row: row + direction, col: captureCol };
    if (!isInBounds(capturePos)) continue;

    const targetPiece = getPiece(board, capturePos);

    if (targetPiece !== null && targetPiece.color !== piece.color) {
      if (capturePos.row === promotionRow) {
        const promotionPieces: PieceType[] = ['queen', 'rook', 'bishop', 'knight'];
        for (const promoPiece of promotionPieces) {
          moves.push({
            from: position,
            to: capturePos,
            piece,
            capturedPiece: targetPiece,
            moveType: 'promotion',
            promotionPiece: promoPiece,
          });
        }
      } else {
        moves.push({
          from: position,
          to: capturePos,
          piece,
          capturedPiece: targetPiece,
          moveType: 'capture',
        });
      }
    }

    // En passant: check the board's en passant target from the game state
    // Since we only have the board here, we need to check if the board encodes en passant
    // En passant target is passed through the board's gameState; however, since this function
    // only receives Board, we handle en passant via the enPassantTarget stored externally.
    // We will handle en passant in a separate check by looking for a special marker.
    // For candidate moves, we'll include en passant if targetPiece is null but
    // the en passant square matches. Since Board doesn't carry enPassantTarget,
    // we skip here and rely on the caller (getLegalMoves) to inject it.
    // However, to be complete per the contract, we won't add en passant here
    // without the target info. The game logic layer handles en passant injection.
  }

  return moves;
}

export function getPawnCandidateMovesWithEnPassant(
  board: Board,
  position: Position,
  piece: Piece,
  enPassantTarget: Position | null
): Move[] {
  const moves = getPawnCandidateMoves(board, position, piece);
  const { row, col } = position;

  if (enPassantTarget === null) return moves;

  const direction = piece.color === 'white' ? -1 : 1;
  const captureCols = [col - 1, col + 1];

  for (const captureCol of captureCols) {
    const capturePos: Position = { row: row + direction, col: captureCol };
    if (!isInBounds(capturePos)) continue;

    if (capturePos.row === enPassantTarget.row && capturePos.col === enPassantTarget.col) {
      // The captured pawn is on the same row as the moving pawn, one column over
      const capturedPawnPos: Position = { row, col: captureCol };
      const capturedPawn = getPiece(board, capturedPawnPos);

      if (
        capturedPawn !== null &&
        capturedPawn.type === 'pawn' &&
        capturedPawn.color !== piece.color
      ) {
        moves.push({
          from: position,
          to: capturePos,
          piece,
          capturedPiece: capturedPawn,
          moveType: 'enPassant',
        });
      }
    }
  }

  return moves;
}

export function getRookCandidateMoves(board: Board, position: Position, piece: Piece): Move[] {
  const directions: Position[] = [
    { row: -1, col: 0 },
    { row: 1, col: 0 },
    { row: 0, col: -1 },
    { row: 0, col: 1 },
  ];
  return getSlidingMoves(board, position, piece, directions);
}

export function getBishopCandidateMoves(board: Board, position: Position, piece: Piece): Move[] {
  const directions: Position[] = [
    { row: -1, col: -1 },
    { row: -1, col: 1 },
    { row: 1, col: -1 },
    { row: 1, col: 1 },
  ];
  return getSlidingMoves(board, position, piece, directions);
}

export function getQueenCandidateMoves(board: Board, position: Position, piece: Piece): Move[] {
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
  return getSlidingMoves(board, position, piece, directions);
}

export function getKnightCandidateMoves(board: Board, position: Position, piece: Piece): Move[] {
  const moves: Move[] = [];
  const { row, col } = position;

  const knightOffsets: Position[] = [
    { row: -2, col: -1 },
    { row: -2, col: 1 },
    { row: -1, col: -2 },
    { row: -1, col: 2 },
    { row: 1, col: -2 },
    { row: 1, col: 2 },
    { row: 2, col: -1 },
    { row: 2, col: 1 },
  ];

  for (const offset of knightOffsets) {
    const target: Position = { row: row + offset.row, col: col + offset.col };
    if (!isInBounds(target)) continue;

    const targetPiece = getPiece(board, target);
    if (targetPiece === null) {
      moves.push({
        from: position,
        to: target,
        piece,
        capturedPiece: null,
        moveType: 'normal',
      });
    } else if (targetPiece.color !== piece.color) {
      moves.push({
        from: position,
        to: target,
        piece,
        capturedPiece: targetPiece,
        moveType: 'capture',
      });
    }
  }

  return moves;
}

export function getKingCandidateMoves(board: Board, position: Position, piece: Piece): Move[] {
  const moves: Move[] = [];
  const { row, col } = position;

  const kingOffsets: Position[] = [
    { row: -1, col: -1 },
    { row: -1, col: 0 },
    { row: -1, col: 1 },
    { row: 0, col: -1 },
    { row: 0, col: 1 },
    { row: 1, col: -1 },
    { row: 1, col: 0 },
    { row: 1, col: 1 },
  ];

  for (const offset of kingOffsets) {
    const target: Position = { row: row + offset.row, col: col + offset.col };
    if (!isInBounds(target)) continue;

    const targetPiece = getPiece(board, target);
    if (targetPiece === null) {
      moves.push({
        from: position,
        to: target,
        piece,
        capturedPiece: null,
        moveType: 'normal',
      });
    } else if (targetPiece.color !== piece.color) {
      moves.push({
        from: position,
        to: target,
        piece,
        capturedPiece: targetPiece,
        moveType: 'capture',
      });
    }
  }

  // Castling candidates (without legality check - that's done in legal move generation)
  if (!piece.hasMoved) {
    // Kingside castling
    const kingsideRookPos: Position = { row, col: 7 };
    const kingsideRook = getPiece(board, kingsideRookPos);
    if (
      kingsideRook !== null &&
      kingsideRook.type === 'rook' &&
      kingsideRook.color === piece.color &&
      !kingsideRook.hasMoved
    ) {
      const f1: Position = { row, col: 5 };
      const g1: Position = { row, col: 6 };
      if (getPiece(board, f1) === null && getPiece(board, g1) === null) {
        moves.push({
          from: position,
          to: { row, col: 6 },
          piece,
          capturedPiece: null,
          moveType: 'castleKingside',
        });
      }
    }

    // Queenside castling
    const queensideRookPos: Position = { row, col: 0 };
    const queensideRook = getPiece(board, queensideRookPos);
    if (
      queensideRook !== null &&
      queensideRook.type === 'rook' &&
      queensideRook.color === piece.color &&
      !queensideRook.hasMoved
    ) {
      const b1: Position = { row, col: 1 };
      const c1: Position = { row, col: 2 };
      const d1: Position = { row, col: 3 };
      if (
        getPiece(board, b1) === null &&
        getPiece(board, c1) === null &&
        getPiece(board, d1) === null
      ) {
        moves.push({
          from: position,
          to: { row, col: 2 },
          piece,
          capturedPiece: null,
          moveType: 'castleQueenside',
        });
      }
    }
  }

  return moves;
}

export function getSlidingMoves(
  board: Board,
  position: Position,
  piece: Piece,
  directions: Position[]
): Move[] {
  const moves: Move[] = [];
  const { row, col } = position;

  for (const dir of directions) {
    let currentRow = row + dir.row;
    let currentCol = col + dir.col;

    while (true) {
      const current: Position = { row: currentRow, col: currentCol };
      if (!isInBounds(current)) break;

      const targetPiece = getPiece(board, current);
      if (targetPiece === null) {
        moves.push({
          from: position,
          to: current,
          piece,
          capturedPiece: null,
          moveType: 'normal',
        });
      } else {
        if (targetPiece.color !== piece.color) {
          moves.push({
            from: position,
            to: current,
            piece,
            capturedPiece: targetPiece,
            moveType: 'capture',
          });
        }
        // Blocked by any piece — stop sliding in this direction
        break;
      }

      currentRow += dir.row;
      currentCol += dir.col;
    }
  }

  return moves;
}