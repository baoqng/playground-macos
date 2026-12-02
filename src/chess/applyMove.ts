// bloom-deps:
import { Move, MoveFlag, PieceType, Color, CastlingRights, Piece } from './types';
import { GameState } from './gameState';
import { cloneBoard, getPieceAt, setPieceAt } from './boardUtils';

export function applyMove(gameState: GameState, move: Move): GameState {
  if (gameState === null || gameState === undefined) {
    throw new TypeError('gameState must be a valid GameState object');
  }
  if (move === null || move === undefined) {
    throw new TypeError('move must be a valid Move object');
  }
  if (typeof move.from !== 'object' || move.from === null) {
    throw new TypeError('move.from must be a valid Position object');
  }
  if (typeof move.to !== 'object' || move.to === null) {
    throw new TypeError('move.to must be a valid Position object');
  }
  if (move.flag === undefined || move.flag === null) {
    throw new TypeError('move.flag must be a valid MoveFlag');
  }

  const newBoard = cloneBoard(gameState.board);

  const movingPiece = getPieceAt(newBoard, move.from);
  if (movingPiece === null) {
    throw new Error(`No piece found at position (${move.from.row}, ${move.from.col})`);
  }

  // Start with current castling rights
  const newCastlingRights: CastlingRights = { ...gameState.castlingRights };

  let newEnPassantSquare: { row: number; col: number } | null = null;
  let newHalfMoveClock = gameState.halfMoveClock + 1;
  let newFullMoveNumber = gameState.fullMoveNumber;

  // Reset half move clock on pawn moves or captures
  if (movingPiece.type === PieceType.Pawn || move.captured) {
    newHalfMoveClock = 0;
  }

  // Increment full move number after black moves
  if (gameState.activeColor === Color.Black) {
    newFullMoveNumber = gameState.fullMoveNumber + 1;
  }

  // Handle special move flags
  if (move.flag === MoveFlag.CastleKingside) {
    // Move king
    setPieceAt(newBoard, move.from, null);
    setPieceAt(newBoard, move.to, movingPiece);

    // Move rook: from h-file to f-file
    const rookFromCol = 7;
    const rookToCol = 5;
    const rookRow = move.from.row;
    const rook = getPieceAt(newBoard, { row: rookRow, col: rookFromCol });
    if (rook === null) {
      throw new Error(`No rook found at (${rookRow}, ${rookFromCol}) for kingside castling`);
    }
    setPieceAt(newBoard, { row: rookRow, col: rookFromCol }, null);
    setPieceAt(newBoard, { row: rookRow, col: rookToCol }, rook);

    // Revoke castling rights for the moving color
    if (movingPiece.color === Color.White) {
      newCastlingRights.whiteKingside = false;
      newCastlingRights.whiteQueenside = false;
    } else {
      newCastlingRights.blackKingside = false;
      newCastlingRights.blackQueenside = false;
    }
  } else if (move.flag === MoveFlag.CastleQueenside) {
    // Move king
    setPieceAt(newBoard, move.from, null);
    setPieceAt(newBoard, move.to, movingPiece);

    // Move rook: from a-file to d-file
    const rookFromCol = 0;
    const rookToCol = 3;
    const rookRow = move.from.row;
    const rook = getPieceAt(newBoard, { row: rookRow, col: rookFromCol });
    if (rook === null) {
      throw new Error(`No rook found at (${rookRow}, ${rookFromCol}) for queenside castling`);
    }
    setPieceAt(newBoard, { row: rookRow, col: rookFromCol }, null);
    setPieceAt(newBoard, { row: rookRow, col: rookToCol }, rook);

    // Revoke castling rights for the moving color
    if (movingPiece.color === Color.White) {
      newCastlingRights.whiteKingside = false;
      newCastlingRights.whiteQueenside = false;
    } else {
      newCastlingRights.blackKingside = false;
      newCastlingRights.blackQueenside = false;
    }
  } else if (move.flag === MoveFlag.EnPassant) {
    // Move pawn
    setPieceAt(newBoard, move.from, null);
    setPieceAt(newBoard, move.to, movingPiece);

    // Remove captured pawn: it's on the same row as the moving pawn's origin, same col as destination
    const capturedPawnRow = move.from.row;
    const capturedPawnCol = move.to.col;
    setPieceAt(newBoard, { row: capturedPawnRow, col: capturedPawnCol }, null);

    newHalfMoveClock = 0;
  } else if (move.flag === MoveFlag.Promotion) {
    // Move pawn and promote
    setPieceAt(newBoard, move.from, null);
    const promotionType = move.promotion ?? PieceType.Queen;
    const promotedPiece: Piece = {
      color: movingPiece.color,
      type: promotionType,
    };
    setPieceAt(newBoard, move.to, promotedPiece);
    newHalfMoveClock = 0;
  } else if (move.flag === MoveFlag.DoublePawnPush) {
    // Move pawn
    setPieceAt(newBoard, move.from, null);
    setPieceAt(newBoard, move.to, movingPiece);

    // Set en passant square: the square the pawn passed over
    const enPassantRow = (move.from.row + move.to.row) / 2;
    newEnPassantSquare = { row: enPassantRow, col: move.from.col };
    newHalfMoveClock = 0;
  } else {
    // Normal move or capture
    setPieceAt(newBoard, move.from, null);
    setPieceAt(newBoard, move.to, movingPiece);
  }

  // Update castling rights based on king or rook moves (for non-castling moves)
  if (move.flag !== MoveFlag.CastleKingside && move.flag !== MoveFlag.CastleQueenside) {
    if (movingPiece.type === PieceType.King) {
      if (movingPiece.color === Color.White) {
        newCastlingRights.whiteKingside = false;
        newCastlingRights.whiteQueenside = false;
      } else {
        newCastlingRights.blackKingside = false;
        newCastlingRights.blackQueenside = false;
      }
    }

    if (movingPiece.type === PieceType.Rook) {
      // White rooks start on row 7
      if (movingPiece.color === Color.White) {
        if (move.from.row === 7 && move.from.col === 7) {
          newCastlingRights.whiteKingside = false;
        } else if (move.from.row === 7 && move.from.col === 0) {
          newCastlingRights.whiteQueenside = false;
        }
      } else {
        // Black rooks start on row 0
        if (move.from.row === 0 && move.from.col === 7) {
          newCastlingRights.blackKingside = false;
        } else if (move.from.row === 0 && move.from.col === 0) {
          newCastlingRights.blackQueenside = false;
        }
      }
    }

    // Revoke castling rights if a rook is captured
    if (move.captured) {
      // White rook captured at h1
      if (move.to.row === 7 && move.to.col === 7) {
        newCastlingRights.whiteKingside = false;
      }
      // White rook captured at a1
      if (move.to.row === 7 && move.to.col === 0) {
        newCastlingRights.whiteQueenside = false;
      }
      // Black rook captured at h8
      if (move.to.row === 0 && move.to.col === 7) {
        newCastlingRights.blackKingside = false;
      }
      // Black rook captured at a8
      if (move.to.row === 0 && move.to.col === 0) {
        newCastlingRights.blackQueenside = false;
      }
    }
  }

  // Toggle active color
  const newActiveColor = gameState.activeColor === Color.White ? Color.Black : Color.White;

  return {
    ...gameState,
    board: newBoard,
    activeColor: newActiveColor,
    castlingRights: newCastlingRights,
    enPassantSquare: newEnPassantSquare,
    halfMoveClock: newHalfMoveClock,
    fullMoveNumber: newFullMoveNumber,
  };
}