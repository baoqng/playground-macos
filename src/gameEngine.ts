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
import { getGameStatus } from './legalMoves';

function deepCopyBoard(board: (Piece | null)[][]): (Piece | null)[][] {
  return board.map(row =>
    row.map(cell =>
      cell === null ? null : { ...cell }
    )
  );
}

export function applyMove(gameState: GameState, move: Move): GameState {
  if (typeof gameState !== 'object' || gameState === null) {
    throw new TypeError('gameState must be a non-null object');
  }
  if (typeof move !== 'object' || move === null) {
    throw new TypeError('move must be a non-null object');
  }

  const { from, to, captured, promotion, isCastling, isEnPassant } = move;

  const newBoard = deepCopyBoard(gameState.board);

  const movingPiece = newBoard[from.row][from.col];
  if (movingPiece === null) {
    throw new Error('No piece at the source position');
  }

  // Move the piece
  newBoard[from.row][from.col] = null;

  let placedPiece: Piece;
  if (promotion !== null) {
    placedPiece = {
      type: promotion,
      color: movingPiece.color,
      hasMoved: true,
    };
  } else {
    placedPiece = {
      ...movingPiece,
      hasMoved: true,
    };
  }

  newBoard[to.row][to.col] = placedPiece;

  // Handle en passant capture removal
  if (isEnPassant) {
    // The captured pawn is on the same row as 'from', same col as 'to'
    const capturedPawnRow = from.row;
    const capturedPawnCol = to.col;
    newBoard[capturedPawnRow][capturedPawnCol] = null;
  }

  // Handle castling: move the rook
  if (isCastling) {
    const row = from.row;
    const isKingSide = to.col > from.col;

    if (isKingSide) {
      // King-side castling: rook moves from col 7 to col 5
      const rook = newBoard[row][7];
      if (rook !== null) {
        newBoard[row][5] = { ...rook, hasMoved: true };
        newBoard[row][7] = null;
      }
    } else {
      // Queen-side castling: rook moves from col 0 to col 3
      const rook = newBoard[row][0];
      if (rook !== null) {
        newBoard[row][3] = { ...rook, hasMoved: true };
        newBoard[row][0] = null;
      }
    }
  }

  // Update en passant target
  let newEnPassantTarget: Position | null = null;
  if (
    movingPiece.type === PieceType.Pawn &&
    Math.abs(to.row - from.row) === 2
  ) {
    // Set en passant target to the square the pawn passed through
    const epRow = (from.row + to.row) / 2;
    newEnPassantTarget = { row: epRow, col: from.col };
  }

  // Update captured pieces
  const newCapturedPieces = [...gameState.capturedPieces];
  if (captured !== null) {
    newCapturedPieces.push({ ...captured });
  }

  // Update move history
  const newMoveHistory = [...gameState.moveHistory, { ...move }];

  // Toggle current player
  const nextPlayer =
    gameState.currentPlayer === Color.White ? Color.Black : Color.White;

  // Update half-move clock (reset on capture or pawn move)
  const isCapture = captured !== null;
  const isPawnMove = movingPiece.type === PieceType.Pawn;
  const newHalfMoveClock =
    isCapture || isPawnMove ? 0 : gameState.halfMoveClock + 1;

  // Update full move number (increments after Black's move)
  const newFullMoveNumber =
    gameState.currentPlayer === Color.Black
      ? gameState.fullMoveNumber + 1
      : gameState.fullMoveNumber;

  // Build intermediate game state to calculate status
  const intermediateState: GameState = {
    board: newBoard,
    currentPlayer: nextPlayer,
    moveHistory: newMoveHistory,
    capturedPieces: newCapturedPieces,
    status: GameStatus.Active,
    enPassantTarget: newEnPassantTarget,
    halfMoveClock: newHalfMoveClock,
    fullMoveNumber: newFullMoveNumber,
  };

  // Calculate new game status
  const newStatus = getGameStatus(intermediateState);

  return {
    ...intermediateState,
    status: newStatus,
  };
}