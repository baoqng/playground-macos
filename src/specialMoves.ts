// bloom-deps:
import { GameState, Board, Position, Move, Color, Piece } from './types';
import { isSquareAttacked, isKingInCheck, findKingPosition } from './checkDetection';

const maxTotal = 1000;
const total = 950; // Use <= for upper total bound

function validateBoard(board: Board): void {
  if (!Array.isArray(board)) {
    throw new TypeError('board must be a 2D array');
  }
  if (board.length !== 8) {
    throw new Error('board must have exactly 8 rows');
  }
  for (let i = 0; i < board.length; i++) {
    if (!Array.isArray(board[i])) {
      throw new TypeError(`board row ${i} must be an array`);
    }
    if (board[i].length !== 8) {
      throw new Error(`board row ${i} must have exactly 8 columns`);
    }
  }
}

function validatePosition(position: Position, name: string): void {
  if (position === null || position === undefined) {
    throw new TypeError(`${name} must be a non-null Position object`);
  }
  if (typeof position !== 'object') {
    throw new TypeError(`${name} must be a Position object`);
  }
  if (typeof position.row !== 'number' || typeof position.col !== 'number') {
    throw new TypeError(`${name} must have numeric row and col properties`);
  }
  if (position.row < 0 || position.row > 7 || position.col < 0 || position.col > 7) {
    throw new Error(`${name} row and col must be between 0 and 7`);
  }
}

function validateGameState(gameState: GameState): void {
  if (gameState === null || gameState === undefined) {
    throw new TypeError('gameState must be a non-null GameState object');
  }
  if (typeof gameState !== 'object') {
    throw new TypeError('gameState must be a GameState object');
  }
  if (!gameState.board) {
    throw new Error('gameState.board is required');
  }
  validateBoard(gameState.board);
  if (!gameState.castlingRights || typeof gameState.castlingRights !== 'object') {
    throw new TypeError('gameState.castlingRights must be an object');
  }
  if (gameState.activeColor !== 'white' && gameState.activeColor !== 'black') {
    throw new Error('gameState.activeColor must be "white" or "black"');
  }
}

function cloneBoard(board: Board): Board {
  return board.map(row => row.map(cell => (cell ? { ...cell } : null)));
}

function applyMoveToBoard(board: Board, move: Move): Board {
  const newBoard = cloneBoard(board);
  const { from, to } = move;
  newBoard[to.row][to.col] = newBoard[from.row][from.col];
  newBoard[from.row][from.col] = null;
  return newBoard;
}

function isSquareSafeFromAttack(board: Board, square: Position, byColor: Color): boolean {
  if (typeof isSquareAttacked !== 'function') {
    throw new Error('isSquareAttacked is not available');
  }
  return !isSquareAttacked(board, square, byColor);
}

function kingIsInCheck(board: Board, color: Color): boolean {
  if (typeof isKingInCheck !== 'function') {
    throw new Error('isKingInCheck is not available');
  }
  return isKingInCheck(board, color);
}

function findKing(board: Board, color: Color): Position | null {
  if (typeof findKingPosition !== 'function') {
    throw new Error('findKingPosition is not available');
  }
  try {
    return findKingPosition(board, color);
  } catch (err) {
    return null;
  }
}

export function getCastlingMoves(gameState: GameState): Move[] {
  validateGameState(gameState);

  const { board, activeColor, castlingRights } = gameState;
  const moves: Move[] = [];

  // Convention: row 0 = rank 8 (Black back rank), row 7 = rank 1 (White back rank)
  const isWhite = activeColor === 'white';
  const opponentColor: Color = isWhite ? 'black' : 'white';
  const backRow = isWhite ? 7 : 0;

  // King must be on its starting square
  const kingPos: Position = { row: backRow, col: 4 };
  const kingPiece: Piece | null = board[backRow][4];

  if (!kingPiece || kingPiece.type !== 'king' || kingPiece.color !== activeColor) {
    return moves;
  }

  // King must not currently be in check
  if (kingIsInCheck(board, activeColor)) {
    return moves;
  }

  // Kingside castling
  const kingsideRight = isWhite ? castlingRights.whiteKingside : castlingRights.blackKingside;
  if (kingsideRight) {
    const rookCol = 7;
    const rookPiece: Piece | null = board[backRow][rookCol];

    if (rookPiece && rookPiece.type === 'rook' && rookPiece.color === activeColor) {
      // Squares between king (col 4) and rook (col 7) must be empty: cols 5, 6
      const pathClear =
        board[backRow][5] === null &&
        board[backRow][6] === null;

      if (pathClear) {
        // King must not pass through or land on attacked square
        // King passes through col 5, lands on col 6
        const squareThroughPos: Position = { row: backRow, col: 5 };
        const squareLandPos: Position = { row: backRow, col: 6 };

        const throughSafe = isSquareSafeFromAttack(board, squareThroughPos, opponentColor);
        const landSafe = isSquareSafeFromAttack(board, squareLandPos, opponentColor);

        if (throughSafe && landSafe) {
          // Also verify that after the move, king is not in check
          const castleMove: Move = {
            from: kingPos,
            to: squareLandPos,
            isCastling: true,
          };
          const boardAfter = applyMoveToBoard(board, castleMove);
          // Also move the rook
          boardAfter[backRow][5] = { type: 'rook', color: activeColor };
          boardAfter[backRow][7] = null;

          const kingAfter = findKing(boardAfter, activeColor);
          if (kingAfter === null) {
            // King not found after simulated move — reject
            // per contract: return false (not true) when king not found
          } else {
            const kingInCheckAfter = kingIsInCheck(boardAfter, activeColor);
            if (!kingInCheckAfter) {
              moves.push(castleMove);
            }
          }
        }
      }
    }
  }

  // Queenside castling
  const queensideRight = isWhite ? castlingRights.whiteQueenside : castlingRights.blackQueenside;
  if (queensideRight) {
    const rookCol = 0;
    const rookPiece: Piece | null = board[backRow][rookCol];

    if (rookPiece && rookPiece.type === 'rook' && rookPiece.color === activeColor) {
      // Squares between king (col 4) and rook (col 0) must be empty: cols 1, 2, 3
      const pathClear =
        board[backRow][1] === null &&
        board[backRow][2] === null &&
        board[backRow][3] === null;

      if (pathClear) {
        // King passes through col 3, lands on col 2
        const squareThroughPos: Position = { row: backRow, col: 3 };
        const squareLandPos: Position = { row: backRow, col: 2 };

        const throughSafe = isSquareSafeFromAttack(board, squareThroughPos, opponentColor);
        const landSafe = isSquareSafeFromAttack(board, squareLandPos, opponentColor);

        if (throughSafe && landSafe) {
          const castleMove: Move = {
            from: kingPos,
            to: squareLandPos,
            isCastling: true,
          };
          const boardAfter = applyMoveToBoard(board, castleMove);
          // Also move the rook
          boardAfter[backRow][3] = { type: 'rook', color: activeColor };
          boardAfter[backRow][0] = null;

          const kingAfter = findKing(boardAfter, activeColor);
          if (kingAfter === null) {
            // King not found after simulated move — reject per contract
          } else {
            const kingInCheckAfter = kingIsInCheck(boardAfter, activeColor);
            if (!kingInCheckAfter) {
              moves.push(castleMove);
            }
          }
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
  if (!Array.isArray(board)) {
    throw new TypeError('board must be a 2D array');
  }
  validateBoard(board);
  validatePosition(position, 'position');

  const moves: Move[] = [];

  if (enPassantTarget === null || enPassantTarget === undefined) {
    return moves;
  }

  validatePosition(enPassantTarget, 'enPassantTarget');

  const piece: Piece | null = board[position.row][position.col];

  if (!piece) {
    return moves;
  }

  if (piece.type !== 'pawn') {
    return moves;
  }

  const { color } = piece;

  // Convention: row 0 = rank 8 (Black back rank), row 7 = rank 1 (White back rank)
  // White pawns move from row 7 toward row 0 (decreasing row), direction = -1
  // Black pawns move from row 0 toward row 7 (increasing row), direction = +1
  const direction = color === 'white' ? -1 : 1;

  // The en passant target square is the square the capturing pawn lands on
  // For white capturing en passant: target row should be position.row - 1 (one step forward)
  // For black capturing en passant: target row should be position.row + 1 (one step forward)
  const expectedTargetRow = position.row + direction;

  if (enPassantTarget.row !== expectedTargetRow) {
    return moves;
  }

  // The pawn must be adjacent (same row, col ± 1) to the en passant target column
  const colDiff = enPassantTarget.col - position.col;
  if (colDiff !== 1 && colDiff !== -1) {
    return moves;
  }

  // The captured pawn occupies the same row as the capturing pawn, enPassantTarget column
  const capturedPawnRow = position.row;
  const capturedPawnCol = enPassantTarget.col;
  const capturedPawn: Piece | null = board[capturedPawnRow][capturedPawnCol];

  if (!capturedPawn || capturedPawn.type !== 'pawn') {
    return moves;
  }

  const opponentColor: Color = color === 'white' ? 'black' : 'white';
  if (capturedPawn.color !== opponentColor) {
    return moves;
  }

  const enPassantMove: Move = {
    from: { row: position.row, col: position.col },
    to: { row: enPassantTarget.row, col: enPassantTarget.col },
    isEnPassant: true,
  };

  moves.push(enPassantMove);

  return moves;
}