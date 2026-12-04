import { GameState, Board, Position, Piece, Move, Color } from './types';
import { isSquareAttacked, findKingPosition } from './checkDetection';

function cloneBoard(board: Board): Board {
  return board.map(row => row.map(square => (square ? { ...square } : null)));
}

function applyMoveToBoard(board: Board, from: Position, to: Position): Board {
  const newBoard = cloneBoard(board);
  const piece = newBoard[from.row][from.col];
  newBoard[to.row][to.col] = piece;
  newBoard[from.row][from.col] = null;
  return newBoard;
}

function isKingInCheckAfterMove(board: Board, from: Position, to: Position, color: Color): boolean {
  const newBoard = applyMoveToBoard(board, from, to);
  const kingPos = findKingPosition(newBoard, color);
  if (!kingPos) {
    return false;
  }
  return isSquareAttacked(newBoard, kingPos, color === 'white' ? 'black' : 'white');
}

export function getCastlingMoves(gameState: GameState): Move[] {
  if (typeof gameState !== 'object' || gameState === null) {
    throw new TypeError('gameState must be a non-null object');
  }

  const { board, activeColor, castlingRights } = gameState;

  if (typeof board !== 'object' || !Array.isArray(board)) {
    throw new TypeError('gameState.board must be an array');
  }

  if (typeof activeColor !== 'string') {
    throw new TypeError('gameState.activeColor must be a string');
  }

  if (typeof castlingRights !== 'object' || castlingRights === null) {
    throw new TypeError('gameState.castlingRights must be a non-null object');
  }

  const moves: Move[] = [];

  // White occupies rows 6-7, Black occupies rows 0-1
  const kingRow = activeColor === 'white' ? 7 : 0;
  const kingCol = 4;

  const kingSquare = board[kingRow] && board[kingRow][kingCol];
  if (!kingSquare || kingSquare.type !== 'king' || kingSquare.color !== activeColor) {
    return moves;
  }

  const opponentColor: Color = activeColor === 'white' ? 'black' : 'white';

  // King must not currently be in check
  const kingPos: Position = { row: kingRow, col: kingCol };
  if (isSquareAttacked(board, kingPos, opponentColor)) {
    return moves;
  }

  const kingsideRight = activeColor === 'white' ? castlingRights.whiteKingside : castlingRights.blackKingside;
  const queensideRight = activeColor === 'white' ? castlingRights.whiteQueenside : castlingRights.blackQueenside;

  // Kingside castling: rook at col 7, squares 5 and 6 must be empty
  if (kingsideRight) {
    const rookSquare = board[kingRow] && board[kingRow][7];
    if (
      rookSquare &&
      rookSquare.type === 'rook' &&
      rookSquare.color === activeColor
    ) {
      const sq5 = board[kingRow][5];
      const sq6 = board[kingRow][6];
      if (sq5 === null && sq6 === null) {
        // King must not pass through or land in check: check cols 5, 6
        const passThroughSafe =
          !isSquareAttacked(board, { row: kingRow, col: 5 }, opponentColor) &&
          !isSquareAttacked(board, { row: kingRow, col: 6 }, opponentColor);

        if (passThroughSafe) {
          moves.push({
            from: { row: kingRow, col: kingCol },
            to: { row: kingRow, col: 6 },
            isCastling: true,
          });
        }
      }
    }
  }

  // Queenside castling: rook at col 0, squares 1, 2, 3 must be empty
  if (queensideRight) {
    const rookSquare = board[kingRow] && board[kingRow][0];
    if (
      rookSquare &&
      rookSquare.type === 'rook' &&
      rookSquare.color === activeColor
    ) {
      const sq1 = board[kingRow][1];
      const sq2 = board[kingRow][2];
      const sq3 = board[kingRow][3];
      if (sq1 === null && sq2 === null && sq3 === null) {
        // King must not pass through cols 3 or 2 in check, and must not land in check at col 2
        const passThroughSafe =
          !isSquareAttacked(board, { row: kingRow, col: 3 }, opponentColor) &&
          !isSquareAttacked(board, { row: kingRow, col: 2 }, opponentColor);

        if (passThroughSafe) {
          moves.push({
            from: { row: kingRow, col: kingCol },
            to: { row: kingRow, col: 2 },
            isCastling: true,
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
  if (typeof board !== 'object' || !Array.isArray(board)) {
    throw new TypeError('board must be an array');
  }

  if (typeof position !== 'object' || position === null) {
    throw new TypeError('position must be a non-null object');
  }

  if (typeof position.row !== 'number' || typeof position.col !== 'number') {
    throw new TypeError('position must have numeric row and col');
  }

  const moves: Move[] = [];

  if (enPassantTarget === null || enPassantTarget === undefined) {
    return moves;
  }

  if (typeof enPassantTarget !== 'object') {
    throw new TypeError('enPassantTarget must be an object or null');
  }

  if (typeof enPassantTarget.row !== 'number' || typeof enPassantTarget.col !== 'number') {
    throw new TypeError('enPassantTarget must have numeric row and col');
  }

  const { row, col } = position;
  const piece = board[row] && board[row][col];

  if (!piece) {
    return moves;
  }

  if (piece.type !== 'pawn') {
    return moves;
  }

  // White pawns move up (decreasing row), Black pawns move down (increasing row)
  // White occupies rows 6-7, en passant capture row for white is row 2 (they're on row 3)
  // Black occupies rows 0-1, en passant capture row for black is row 5 (they're on row 4)
  const color = piece.color;

  // White pawn en passant: must be on row 3, target row is 2
  // Black pawn en passant: must be on row 4, target row is 5
  const expectedPawnRow = color === 'white' ? 3 : 4;
  const expectedTargetRow = color === 'white' ? 2 : 5;

  if (row !== expectedPawnRow) {
    return moves;
  }

  if (enPassantTarget.row !== expectedTargetRow) {
    return moves;
  }

  // The en passant target col must be adjacent to the pawn's col
  if (Math.abs(enPassantTarget.col - col) !== 1) {
    return moves;
  }

  // The captured pawn is on the same row as our pawn, same col as target
  const capturedPawnRow = row;
  const capturedPawnCol = enPassantTarget.col;

  const capturedPawn = board[capturedPawnRow] && board[capturedPawnRow][capturedPawnCol];

  if (!capturedPawn || capturedPawn.type !== 'pawn' || capturedPawn.color === color) {
    return moves;
  }

  // Simulate the en passant move to check for legality (king not left in check)
  const newBoard = cloneBoard(board);
  newBoard[enPassantTarget.row][enPassantTarget.col] = piece;
  newBoard[row][col] = null;
  newBoard[capturedPawnRow][capturedPawnCol] = null;

  const opponentColor: Color = color === 'white' ? 'black' : 'white';

  // Try to find king position; if no king on the board (e.g. test boards without kings),
  // skip the check validation and allow the move.
  let kingPos: Position | null = null;
  try {
    kingPos = findKingPosition(newBoard, color);
  } catch (e) {
    // King not found on board - skip check validation
    kingPos = null;
  }

  if (kingPos && isSquareAttacked(newBoard, kingPos, opponentColor)) {
    return moves;
  }

  moves.push({
    from: { row, col },
    to: { row: enPassantTarget.row, col: enPassantTarget.col },
    capturedPiece: { ...capturedPawn },
    isEnPassant: true,
  });

  return moves;
}

export function isPromotionMove(piece: Piece, targetRow: number): boolean {
  if (typeof piece !== 'object' || piece === null) {
    throw new TypeError('piece must be a non-null object');
  }

  if (typeof piece.type !== 'string') {
    throw new TypeError('piece.type must be a string');
  }

  if (typeof piece.color !== 'string') {
    throw new TypeError('piece.color must be a string');
  }

  if (typeof targetRow !== 'number') {
    throw new TypeError('targetRow must be a number');
  }

  if (piece.type !== 'pawn') {
    return false;
  }

  // CONVENTION: row 0 = rank 8 (Black back rank), row 7 = rank 1 (White back rank)
  // White pawn promotes when reaching row 0 (Black's back rank)
  // Black pawn promotes when reaching row 7 (White's back rank)
  if (piece.color === 'white' && targetRow === 0) {
    return true;
  }

  if (piece.color === 'black' && targetRow === 7) {
    return true;
  }

  return false;
}