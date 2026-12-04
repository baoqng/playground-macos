// bloom-deps:
import { Board, Position, Move, GameState, Color, Piece, PieceType } from './types';

export function getEnPassantMoves(
  board: Board,
  position: Position,
  enPassantTarget: Position | null,
  activeColor: Color
): Move[] {
  if (enPassantTarget === null) {
    return [];
  }

  const { row, col } = position;
  const piece = board[row]?.[col];

  if (!piece || piece.type !== 'pawn' || piece.color !== activeColor) {
    return [];
  }

  // White pawns are on rows 6-7, move upward (decreasing row index)
  // Black pawns are on rows 0-1, move downward (increasing row index)
  // En passant for white: pawn must be on row 3 (rank 5), capturing to row 2
  // En passant for black: pawn must be on row 4 (rank 4), capturing to row 5

  const expectedPawnRow = activeColor === 'white' ? 3 : 4;

  if (row !== expectedPawnRow) {
    return [];
  }

  const { row: epRow, col: epCol } = enPassantTarget;

  // The en passant target square must be diagonally adjacent
  const rowDiff = epRow - row;
  const colDiff = Math.abs(epCol - col);

  const expectedRowDiff = activeColor === 'white' ? -1 : 1;

  if (rowDiff !== expectedRowDiff || colDiff !== 1) {
    return [];
  }

  // The captured pawn is on the same row as our pawn, same col as target
  const capturedPawnRow = row;
  const capturedPawnCol = epCol;
  const capturedPiece = board[capturedPawnRow]?.[capturedPawnCol] ?? null;

  const move: Move = {
    from: { row, col },
    to: { row: epRow, col: epCol },
    capturedPiece: capturedPiece,
    isEnPassant: true,
  };

  return [move];
}

export function getCastlingMoves(
  state: GameState,
  isSquareAttacked: (board: Board, pos: Position, byColor: Color) => boolean
): Move[] {
  const { board, activeColor, castlingRights } = state;
  const moves: Move[] = [];

  // Convention: row 0 = Black back rank, row 7 = White back rank
  const kingRow = activeColor === 'white' ? 7 : 0;
  const opponentColor: Color = activeColor === 'white' ? 'black' : 'white';

  // Find king
  const kingCol = 4;
  const kingPiece = board[kingRow]?.[kingCol];

  if (!kingPiece || kingPiece.type !== 'king' || kingPiece.color !== activeColor) {
    return [];
  }

  // King must not currently be in check
  if (isSquareAttacked(board, { row: kingRow, col: kingCol }, opponentColor)) {
    return [];
  }

  // Kingside castling
  const kingsideRight =
    activeColor === 'white' ? castlingRights.whiteKingside : castlingRights.blackKingside;

  if (kingsideRight) {
    // Squares between king (col 4) and rook (col 7): cols 5 and 6 must be empty
    const kingsideEmpty =
      board[kingRow][5] === null && board[kingRow][6] === null;

    if (kingsideEmpty) {
      // King must not pass through or land on attacked squares: cols 5 and 6
      const kingsideNotAttacked =
        !isSquareAttacked(board, { row: kingRow, col: 5 }, opponentColor) &&
        !isSquareAttacked(board, { row: kingRow, col: 6 }, opponentColor);

      if (kingsideNotAttacked) {
        // Verify rook is in place
        const rookPiece = board[kingRow][7];
        if (rookPiece && rookPiece.type === 'rook' && rookPiece.color === activeColor) {
          const castlingMove: Move = {
            from: { row: kingRow, col: kingCol },
            to: { row: kingRow, col: 6 },
            isCastling: true,
            castlingRookFrom: { row: kingRow, col: 7 },
            castlingRookTo: { row: kingRow, col: 5 },
          };
          moves.push(castlingMove);
        }
      }
    }
  }

  // Queenside castling
  const queensideRight =
    activeColor === 'white' ? castlingRights.whiteQueenside : castlingRights.blackQueenside;

  if (queensideRight) {
    // Squares between king (col 4) and rook (col 0): cols 1, 2, 3 must be empty
    const queensideEmpty =
      board[kingRow][1] === null &&
      board[kingRow][2] === null &&
      board[kingRow][3] === null;

    if (queensideEmpty) {
      // King must not pass through or land on attacked squares: cols 3 and 2
      const queensideNotAttacked =
        !isSquareAttacked(board, { row: kingRow, col: 3 }, opponentColor) &&
        !isSquareAttacked(board, { row: kingRow, col: 2 }, opponentColor);

      if (queensideNotAttacked) {
        // Verify rook is in place
        const rookPiece = board[kingRow][0];
        if (rookPiece && rookPiece.type === 'rook' && rookPiece.color === activeColor) {
          const castlingMove: Move = {
            from: { row: kingRow, col: kingCol },
            to: { row: kingRow, col: 2 },
            isCastling: true,
            castlingRookFrom: { row: kingRow, col: 0 },
            castlingRookTo: { row: kingRow, col: 3 },
          };
          moves.push(castlingMove);
        }
      }
    }
  }

  return moves;
}

export function applyPromotion(board: Board, move: Move): Board {
  const { from, to } = move;
  const { row: toRow, col: toCol } = to;

  // Deep copy the board
  const newBoard: Board = board.map((r) => [...r]);

  const piece = newBoard[toRow][toCol];

  if (!piece || piece.type !== 'pawn') {
    return newBoard;
  }

  // Convention: row 0 = Black back rank (black pawns don't promote here, white does)
  // White promotes at row 0, Black promotes at row 7
  const isWhitePromotion = piece.color === 'white' && toRow === 0;
  const isBlackPromotion = piece.color === 'black' && toRow === 7;

  if (!isWhitePromotion && !isBlackPromotion) {
    return newBoard;
  }

  const promotionPieceType: PieceType = move.promotionPiece ?? 'queen';

  newBoard[toRow][toCol] = {
    type: promotionPieceType,
    color: piece.color,
  };

  return newBoard;
}