// bloom-deps:
import { Board, CastlingRights, Color, GameState, Move, MoveType, Piece, PieceType, Position } from './types';
import { getPseudoLegalMoves } from './moveGeneration';

function isOnBoard(row: number, col: number): boolean {
  return row >= 0 && row <= 7 && col >= 0 && col <= 7;
}

function cloneBoard(board: Board): Board {
  return board.map(row => row.map(cell => (cell ? { ...cell } : null)));
}

function applyMoveToBoard(board: Board, from: Position, to: Position): Board {
  const newBoard = cloneBoard(board);
  const piece = newBoard[from.row][from.col];
  newBoard[to.row][to.col] = piece;
  newBoard[from.row][from.col] = null;
  return newBoard;
}

function findKing(board: Board, color: Color): Position | null {
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (piece && piece.type === 'king' && piece.color === color) {
        return { row, col };
      }
    }
  }
  return null;
}

function isSquareAttackedBy(board: Board, position: Position, attackerColor: Color): boolean {
  const { row, col } = position;

  // Special-case pawn attacks — do NOT rely on move generator for pawn captures
  const pawnDirection = attackerColor === 'white' ? 1 : -1;
  const pawnAttackRow = row + pawnDirection;
  if (isOnBoard(pawnAttackRow, col - 1)) {
    const p = board[pawnAttackRow][col - 1];
    if (p && p.type === 'pawn' && p.color === attackerColor) return true;
  }
  if (isOnBoard(pawnAttackRow, col + 1)) {
    const p = board[pawnAttackRow][col + 1];
    if (p && p.type === 'pawn' && p.color === attackerColor) return true;
  }

  // Check all other attacker pieces
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece || piece.color !== attackerColor || piece.type === 'pawn') continue;
      const moves = getPseudoLegalMoves(board, { row: r, col: c }, piece);
      if (moves.some(m => m.row === row && m.col === col)) return true;
    }
  }
  return false;
}

function isKingInCheck(board: Board, color: Color): boolean {
  const kingPos = findKing(board, color);
  if (!kingPos) return false;
  const opponentColor: Color = color === 'white' ? 'black' : 'white';
  return isSquareAttackedBy(board, kingPos, opponentColor);
}

export function getEnPassantMoves(gameState: GameState, position: Position): Move[] {
  const { board, enPassantTarget, currentTurn } = gameState;
  const { row, col } = position;

  const moves: Move[] = [];

  if (!enPassantTarget) return moves;

  const piece = board[row][col];
  if (!piece || piece.type !== 'pawn' || piece.color !== currentTurn) return moves;

  // White pawns move from row 6 toward row 0 (decreasing row index).
  // Black pawns move from row 1 toward row 7 (increasing row index).
  // White en passant: pawn must be on row 3 (rank 5), captures to row 2 (rank 6).
  // Black en passant: pawn must be on row 4 (rank 4), captures to row 5 (rank 3).
  const expectedRow = piece.color === 'white' ? 3 : 4;
  if (row !== expectedRow) return moves;

  const direction = piece.color === 'white' ? -1 : 1;
  const targetRow = row + direction;

  // The en passant target square must be diagonally forward
  if (enPassantTarget.row !== targetRow) return moves;
  if (Math.abs(enPassantTarget.col - col) !== 1) return moves;

  // The captured pawn is on the same row as the moving pawn, at enPassantTarget.col
  const capturedPawnRow = row;
  const capturedPawnCol = enPassantTarget.col;
  const capturedPawn = board[capturedPawnRow][capturedPawnCol];

  if (!capturedPawn || capturedPawn.type !== 'pawn') return moves;
  const opponentColor: Color = piece.color === 'white' ? 'black' : 'white';
  if (capturedPawn.color !== opponentColor) return moves;

  // Simulate the move to ensure king is not in check
  const newBoard = cloneBoard(board);
  newBoard[targetRow][enPassantTarget.col] = piece;
  newBoard[row][col] = null;
  newBoard[capturedPawnRow][capturedPawnCol] = null;

  if (isKingInCheck(newBoard, piece.color)) return moves;

  moves.push({
    from: { row, col },
    to: { row: targetRow, col: enPassantTarget.col },
    moveType: MoveType.EnPassant,
    capturedPiece: capturedPawn,
  });

  return moves;
}

export function getCastlingMoves(gameState: GameState): Move[] {
  const { board, currentTurn, castlingRights } = gameState;
  const moves: Move[] = [];

  // King must not currently be in check
  if (isKingInCheck(board, currentTurn)) return moves;

  const opponentColor: Color = currentTurn === 'white' ? 'black' : 'white';

  // White: king at row 7 col 4; Black: king at row 0 col 4
  const kingRow = currentTurn === 'white' ? 7 : 0;
  const kingCol = 4;

  const king = board[kingRow][kingCol];
  if (!king || king.type !== 'king' || king.color !== currentTurn) return moves;

  // Kingside castling
  const canCastleKingside =
    currentTurn === 'white' ? castlingRights.whiteKingside : castlingRights.blackKingside;

  if (canCastleKingside) {
    // Rook at col 7; squares col 5 and col 6 must be empty
    const kingsideRook = board[kingRow][7];
    const squareF = board[kingRow][5]; // col 5
    const squareG = board[kingRow][6]; // col 6

    if (
      kingsideRook &&
      kingsideRook.type === 'rook' &&
      kingsideRook.color === currentTurn &&
      squareF === null &&
      squareG === null
    ) {
      // King must not pass through or land on attacked squares
      // King passes through col 5 and lands on col 6
      const passThrough: Position = { row: kingRow, col: 5 };
      const landingSquare: Position = { row: kingRow, col: 6 };

      const boardAfterPassThrough = applyMoveToBoard(board, { row: kingRow, col: kingCol }, passThrough);
      const boardAfterLanding = applyMoveToBoard(board, { row: kingRow, col: kingCol }, landingSquare);

      const passThroughAttacked = isSquareAttackedBy(boardAfterPassThrough, passThrough, opponentColor);
      const landingAttacked = isSquareAttackedBy(boardAfterLanding, landingSquare, opponentColor);

      if (!passThroughAttacked && !landingAttacked) {
        moves.push({
          from: { row: kingRow, col: kingCol },
          to: { row: kingRow, col: 6 },
          moveType: MoveType.Castling,
        });
      }
    }
  }

  // Queenside castling
  const canCastleQueenside =
    currentTurn === 'white' ? castlingRights.whiteQueenside : castlingRights.blackQueenside;

  if (canCastleQueenside) {
    // Rook at col 0; squares col 1, col 2, col 3 must be empty
    const queensideRook = board[kingRow][0];
    const squareB = board[kingRow][1]; // col 1
    const squareC = board[kingRow][2]; // col 2
    const squareD = board[kingRow][3]; // col 3

    if (
      queensideRook &&
      queensideRook.type === 'rook' &&
      queensideRook.color === currentTurn &&
      squareB === null &&
      squareC === null &&
      squareD === null
    ) {
      // King passes through col 3 and lands on col 2
      const passThrough: Position = { row: kingRow, col: 3 };
      const landingSquare: Position = { row: kingRow, col: 2 };

      const boardAfterPassThrough = applyMoveToBoard(board, { row: kingRow, col: kingCol }, passThrough);
      const boardAfterLanding = applyMoveToBoard(board, { row: kingRow, col: kingCol }, landingSquare);

      const passThroughAttacked = isSquareAttackedBy(boardAfterPassThrough, passThrough, opponentColor);
      const landingAttacked = isSquareAttackedBy(boardAfterLanding, landingSquare, opponentColor);

      if (!passThroughAttacked && !landingAttacked) {
        moves.push({
          from: { row: kingRow, col: kingCol },
          to: { row: kingRow, col: 2 },
          moveType: MoveType.Castling,
        });
      }
    }
  }

  return moves;
}

export function isPromotionMove(piece: Piece, to: Position): boolean {
  if (piece.type !== 'pawn') return false;
  // White pawns promote at row 0 (rank 8, Black's back rank)
  // Black pawns promote at row 7 (rank 1, White's back rank)
  if (piece.color === 'white' && to.row === 0) return true;
  if (piece.color === 'black' && to.row === 7) return true;
  return false;
}