// bloom-deps:
import { GameState, Move, Board, Position, Piece, PieceColor, PieceType } from './types';
import { cloneBoard, getPieceAt, setPieceAt } from './board';
import { updateCastlingRights } from './specialMoves';

function cloneGameState(gameState: GameState): GameState {
  return {
    board: cloneBoard(gameState.board),
    currentTurn: gameState.currentTurn,
    status: gameState.status,
    castlingRights: { ...gameState.castlingRights },
    enPassantTarget: gameState.enPassantTarget ? { ...gameState.enPassantTarget } : null,
    moveHistory: [...gameState.moveHistory],
    capturedPieces: {
      white: [...gameState.capturedPieces.white],
      black: [...gameState.capturedPieces.black],
    },
    halfMoveClock: gameState.halfMoveClock,
    fullMoveNumber: gameState.fullMoveNumber,
  };
}

function computeEnPassantTarget(move: Move): Position | null {
  const { piece, from, to } = move;
  if (piece.type !== 'pawn') return null;
  const rowDiff = Math.abs(to.row - from.row);
  if (rowDiff !== 2) return null;
  // The en passant target square is the square the pawn passed through
  const targetRow = (from.row + to.row) / 2;
  return { row: targetRow, col: from.col };
}

export function applyMove(gameState: GameState, move: Move): GameState {
  if (!gameState || typeof gameState !== 'object') {
    throw new TypeError('gameState must be a valid GameState object');
  }
  if (!move || typeof move !== 'object') {
    throw new TypeError('move must be a valid Move object');
  }
  if (!move.from || !move.to || !move.piece || !move.moveType) {
    throw new Error('move must have from, to, piece, and moveType fields');
  }

  const newState = cloneGameState(gameState);
  const { board } = newState;
  const { from, to, piece, moveType, capturedPiece, promotionPiece } = move;

  // Remove piece from source square
  setPieceAt(board, from, null);

  // Handle en passant capture — remove the captured pawn
  if (moveType === 'enPassant') {
    // The captured pawn is on the same row as the moving pawn's origin, same col as destination
    const capturedPawnRow = from.row;
    const capturedPawnCol = to.col;
    const capturedPawnPos: Position = { row: capturedPawnRow, col: capturedPawnCol };
    const enPassantCaptured = getPieceAt(board, capturedPawnPos);
    setPieceAt(board, capturedPawnPos, null);
    if (enPassantCaptured) {
      if (enPassantCaptured.color === 'white') {
        newState.capturedPieces.black.push(enPassantCaptured);
      } else {
        newState.capturedPieces.white.push(enPassantCaptured);
      }
    }
  }

  // Handle regular capture — add captured piece to captured list
  if (capturedPiece && moveType === 'capture') {
    if (capturedPiece.color === 'white') {
      newState.capturedPieces.black.push({ ...capturedPiece });
    } else {
      newState.capturedPieces.white.push({ ...capturedPiece });
    }
  }

  // Handle castling — move the rook as well
  if (moveType === 'castleKingside') {
    // King moves from e-file (col 4) to g-file (col 6)
    // Rook moves from h-file (col 7) to f-file (col 5)
    const rookFromCol = 7;
    const rookToCol = 5;
    const rookRow = from.row;
    const rook = getPieceAt(board, { row: rookRow, col: rookFromCol });
    setPieceAt(board, { row: rookRow, col: rookFromCol }, null);
    setPieceAt(board, { row: rookRow, col: rookToCol }, rook);
  }

  if (moveType === 'castleQueenside') {
    // King moves from e-file (col 4) to c-file (col 2)
    // Rook moves from a-file (col 0) to d-file (col 3)
    const rookFromCol = 0;
    const rookToCol = 3;
    const rookRow = from.row;
    const rook = getPieceAt(board, { row: rookRow, col: rookFromCol });
    setPieceAt(board, { row: rookRow, col: rookFromCol }, null);
    setPieceAt(board, { row: rookRow, col: rookToCol }, rook);
  }

  // Determine the piece to place on the destination square
  let pieceToPlace: Piece = { ...piece };

  // Handle pawn promotion — replace pawn with promotion piece
  if (moveType === 'promotion') {
    const promoteTo: PieceType = promotionPiece ?? 'queen';
    pieceToPlace = { type: promoteTo, color: piece.color };
    // If there was a captured piece during promotion
    if (capturedPiece) {
      if (capturedPiece.color === 'white') {
        newState.capturedPieces.black.push({ ...capturedPiece });
      } else {
        newState.capturedPieces.white.push({ ...capturedPiece });
      }
    }
  }

  // Place piece on destination square
  setPieceAt(board, to, pieceToPlace);

  // Update castling rights
  newState.castlingRights = updateCastlingRights(newState.castlingRights, move);

  // Update en passant target square
  newState.enPassantTarget = computeEnPassantTarget(move);

  // Update half-move clock (reset on pawn move or capture, increment otherwise)
  if (piece.type === 'pawn' || capturedPiece || moveType === 'enPassant') {
    newState.halfMoveClock = 0;
  } else {
    newState.halfMoveClock = gameState.halfMoveClock + 1;
  }

  // Update full move number (increments after Black's move)
  if (gameState.currentTurn === 'black') {
    newState.fullMoveNumber = gameState.fullMoveNumber + 1;
  }

  // Switch turn
  newState.currentTurn = gameState.currentTurn === 'white' ? 'black' : 'white';

  // Add move to history
  newState.moveHistory = [...gameState.moveHistory, { ...move }];

  // Reset status to active (caller is responsible for detecting check/checkmate/stalemate)
  newState.status = 'active';

  return newState;
}