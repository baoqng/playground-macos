// bloom-deps:
import { Board, CastlingRights, Color, Move, Piece, PieceType, Position } from './types';

function cloneBoard(board: Board): Board {
  return board.map(row => row.map(cell => (cell ? { ...cell } : null)));
}

function isInBounds(row: number, col: number): boolean {
  return row >= 0 && row <= 7 && col >= 0 && col <= 7;
}

export function getEnPassantMoves(
  board: Board,
  position: Position,
  enPassantTarget: Position | null
): Move[] {
  const moves: Move[] = [];

  if (!enPassantTarget) {
    return moves;
  }

  const { row, col } = position;
  const piece = board[row][col];

  if (!piece || piece.type !== PieceType.Pawn) {
    return moves;
  }

  const { color } = piece;

  // White pawns move up (decreasing row), Black pawns move down (increasing row)
  // row 0 = rank 8 (Black back rank), row 7 = rank 1 (White back rank)
  const direction = color === Color.White ? -1 : 1;

  // En passant: pawn must be on the correct rank
  // White pawns perform en passant from row 3, Black from row 4
  const enPassantRank = color === Color.White ? 3 : 4;

  if (row !== enPassantRank) {
    return moves;
  }

  const { row: epRow, col: epCol } = enPassantTarget;

  // The en passant target square should be directly diagonal to this pawn
  if (epRow === row + direction && (epCol === col - 1 || epCol === col + 1)) {
    if (isInBounds(epRow, epCol)) {
      // The captured pawn is on the same row as the moving pawn, but the target column
      const capturedPawnRow = row;
      const capturedPawnCol = epCol;
      const capturedPawn = board[capturedPawnRow][capturedPawnCol];

      const move: Move = {
        from: { row, col },
        to: { row: epRow, col: epCol },
        captured: capturedPawn ?? undefined,
        enPassant: true
      };

      moves.push(move);
    }
  }

  return moves;
}

export function getCastlingMoves(
  board: Board,
  color: Color,
  castlingRights: CastlingRights,
  isSquareAttacked: (board: Board, pos: Position, byColor: Color) => boolean
): Move[] {
  const moves: Move[] = [];

  // row 0 = Black back rank, row 7 = White back rank
  const row = color === Color.White ? 7 : 0;
  const opponentColor = color === Color.White ? Color.Black : Color.White;

  const kingsideRight = color === Color.White
    ? castlingRights.whiteKingside
    : castlingRights.blackKingside;

  const queensideRight = color === Color.White
    ? castlingRights.whiteQueenside
    : castlingRights.blackQueenside;

  const kingCol = 4;

  // King must be in its original position
  const king = board[row][kingCol];
  if (!king || king.type !== PieceType.King || king.color !== color) {
    return moves;
  }

  // King must not currently be in check
  if (isSquareAttacked(board, { row, col: kingCol }, opponentColor)) {
    return moves;
  }

  // Kingside castling: rook at col 7, squares 5 and 6 must be empty
  if (kingsideRight) {
    const rook = board[row][7];
    const sq5Empty = board[row][5] === null;
    const sq6Empty = board[row][6] === null;

    if (
      rook &&
      rook.type === PieceType.Rook &&
      rook.color === color &&
      sq5Empty &&
      sq6Empty
    ) {
      // King must not pass through or land on attacked squares
      const sq5Attacked = isSquareAttacked(board, { row, col: 5 }, opponentColor);
      const sq6Attacked = isSquareAttacked(board, { row, col: 6 }, opponentColor);

      if (!sq5Attacked && !sq6Attacked) {
        const move: Move = {
          from: { row, col: kingCol },
          to: { row, col: 6 },
          castling: 'kingside'
        };
        moves.push(move);
      }
    }
  }

  // Queenside castling: rook at col 0, squares 1, 2, and 3 must be empty
  if (queensideRight) {
    const rook = board[row][0];
    const sq1Empty = board[row][1] === null;
    const sq2Empty = board[row][2] === null;
    const sq3Empty = board[row][3] === null;

    if (
      rook &&
      rook.type === PieceType.Rook &&
      rook.color === color &&
      sq1Empty &&
      sq2Empty &&
      sq3Empty
    ) {
      // King must not pass through or land on attacked squares (cols 2 and 3)
      const sq3Attacked = isSquareAttacked(board, { row, col: 3 }, opponentColor);
      const sq2Attacked = isSquareAttacked(board, { row, col: 2 }, opponentColor);

      if (!sq3Attacked && !sq2Attacked) {
        const move: Move = {
          from: { row, col: kingCol },
          to: { row, col: 2 },
          castling: 'queenside'
        };
        moves.push(move);
      }
    }
  }

  return moves;
}

export function applyPromotion(board: Board, position: Position): Board {
  const { row, col } = position;
  const piece = board[row][col];

  if (!piece || piece.type !== PieceType.Pawn) {
    return board;
  }

  const { color } = piece;

  // White promotes at row 0 (rank 8), Black promotes at row 7 (rank 1)
  const promotionRow = color === Color.White ? 0 : 7;

  if (row !== promotionRow) {
    return board;
  }

  const newBoard = cloneBoard(board);

  // Auto-promote to queen
  newBoard[row][col] = {
    type: PieceType.Queen,
    color
  };

  return newBoard;
}