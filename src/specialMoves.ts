// bloom-deps:
import {
  GameState,
  Position,
  Move,
  Piece,
  PieceColor,
  Board,
  CastlingRights,
  BOARD_SIZE,
  WHITE_BACK_RANK,
  BLACK_BACK_RANK,
  WHITE_PROMOTION_ROW,
  BLACK_PROMOTION_ROW,
  WHITE_PAWN_START_ROW,
  BLACK_PAWN_START_ROW,
  WHITE_PAWN_DIRECTION,
  BLACK_PAWN_DIRECTION,
  KING_START_COL,
  KINGSIDE_ROOK_COL,
  QUEENSIDE_ROOK_COL,
  KINGSIDE_KING_DEST_COL,
  QUEENSIDE_KING_DEST_COL,
  KINGSIDE_ROOK_DEST_COL,
  QUEENSIDE_ROOK_DEST_COL,
  isInBounds,
} from './types';

function isSquareAttacked(board: Board, row: number, col: number, byColor: PieceColor): boolean {
  // Check pawn attacks
  // [REQUIRED] Pawn attack source row: White = row+1, Black = row-1
  if (byColor === 'white') {
    const attackerRow = row + 1;
    for (const attackerCol of [col - 1, col + 1]) {
      if (isInBounds(attackerRow, attackerCol)) {
        const piece = board[attackerRow][attackerCol];
        if (piece !== null && piece !== undefined && piece.type === 'pawn' && piece.color === 'white') {
          return true;
        }
      }
    }
  } else {
    const attackerRow = row - 1;
    for (const attackerCol of [col - 1, col + 1]) {
      if (isInBounds(attackerRow, attackerCol)) {
        const piece = board[attackerRow][attackerCol];
        if (piece !== null && piece !== undefined && piece.type === 'pawn' && piece.color === 'black') {
          return true;
        }
      }
    }
  }

  // Check knight attacks
  const knightMoves = [
    [-2, -1], [-2, 1], [-1, -2], [-1, 2],
    [1, -2], [1, 2], [2, -1], [2, 1],
  ];
  for (const [dr, dc] of knightMoves) {
    const r = row + dr;
    const c = col + dc;
    if (isInBounds(r, c)) {
      const piece = board[r][c];
      if (piece !== null && piece !== undefined && piece.type === 'knight' && piece.color === byColor) {
        return true;
      }
    }
  }

  // Check sliding pieces: rook/queen (orthogonal)
  const orthogonalDirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  for (const [dr, dc] of orthogonalDirs) {
    let r = row + dr;
    let c = col + dc;
    while (isInBounds(r, c)) {
      const piece = board[r][c];
      if (piece !== null && piece !== undefined) {
        if (piece.color === byColor && (piece.type === 'rook' || piece.type === 'queen')) {
          return true;
        }
        break;
      }
      r += dr;
      c += dc;
    }
  }

  // Check sliding pieces: bishop/queen (diagonal)
  const diagonalDirs = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  for (const [dr, dc] of diagonalDirs) {
    let r = row + dr;
    let c = col + dc;
    while (isInBounds(r, c)) {
      const piece = board[r][c];
      if (piece !== null && piece !== undefined) {
        if (piece.color === byColor && (piece.type === 'bishop' || piece.type === 'queen')) {
          return true;
        }
        break;
      }
      r += dr;
      c += dc;
    }
  }

  // Check king attacks
  const kingMoves = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1],           [0, 1],
    [1, -1],  [1, 0],  [1, 1],
  ];
  for (const [dr, dc] of kingMoves) {
    const r = row + dr;
    const c = col + dc;
    if (isInBounds(r, c)) {
      const piece = board[r][c];
      if (piece !== null && piece !== undefined && piece.type === 'king' && piece.color === byColor) {
        return true;
      }
    }
  }

  return false;
}

function isKingInCheck(board: Board, kingColor: PieceColor): boolean {
  let kingRow = -1;
  let kingCol = -1;

  outer:
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      const piece = board[r][c];
      if (piece !== null && piece !== undefined && piece.type === 'king' && piece.color === kingColor) {
        kingRow = r;
        kingCol = c;
        break outer;
      }
    }
  }

  if (kingRow === -1) {
    // [REQUIRED] Return false (not true) when king is not found after simulated move
    return false;
  }

  const opponentColor: PieceColor = kingColor === 'white' ? 'black' : 'white';
  return isSquareAttacked(board, kingRow, kingCol, opponentColor);
}

function cloneBoard(board: Board): Board {
  return board.map(row => row.map(cell => (cell === null ? null : { ...cell })));
}

export function getEnPassantMoves(gameState: GameState, position: Position): Move[] {
  if (typeof gameState !== 'object' || gameState === null) {
    throw new TypeError('gameState must be a non-null object');
  }
  if (typeof position !== 'object' || position === null) {
    throw new TypeError('position must be a non-null object');
  }

  const { board, currentTurn, enPassantTarget } = gameState;
  const { row, col } = position;

  if (!isInBounds(row, col)) {
    throw new Error(`Position (${row}, ${col}) is out of bounds`);
  }

  const moves: Move[] = [];

  const piece = board[row][col];
  if (piece === null || piece === undefined) {
    return moves;
  }

  // [REQUIRED] Guard isMoveLegal: reject moves where piece color !== currentTurn
  if (piece.color !== currentTurn) {
    return moves;
  }

  if (piece.type !== 'pawn') {
    return moves;
  }

  if (enPassantTarget === null || enPassantTarget === undefined) {
    return moves;
  }

  const { row: epRow, col: epCol } = enPassantTarget;

  // The en passant target square must be on the correct row for the capturing pawn
  // White pawns capture upward (direction -1), black pawns capture downward (direction +1)
  const direction = piece.color === 'white' ? WHITE_PAWN_DIRECTION : BLACK_PAWN_DIRECTION;
  const expectedEpRow = row + direction;

  if (epRow !== expectedEpRow) {
    return moves;
  }

  // The en passant target must be in an adjacent column
  if (Math.abs(epCol - col) !== 1) {
    return moves;
  }

  // The captured pawn is on the same row as the capturing pawn, in the ep target column
  const capturedPawnRow = row;
  const capturedPawnCol = epCol;
  const capturedPiece = board[capturedPawnRow][capturedPawnCol];

  if (capturedPiece === null || capturedPiece === undefined) {
    return moves;
  }

  if (capturedPiece.type !== 'pawn') {
    return moves;
  }

  const opponentColor: PieceColor = piece.color === 'white' ? 'black' : 'white';
  if (capturedPiece.color !== opponentColor) {
    return moves;
  }

  // Simulate the move to ensure king is not in check
  const simulatedBoard = cloneBoard(board);
  simulatedBoard[epRow][epCol] = piece;
  simulatedBoard[row][col] = null;
  simulatedBoard[capturedPawnRow][capturedPawnCol] = null;

  if (isKingInCheck(simulatedBoard, piece.color)) {
    return moves;
  }

  moves.push({
    from: { row, col },
    to: { row: epRow, col: epCol },
    capturedPiece: capturedPiece,
    isEnPassant: true,
  });

  return moves;
}

export function getCastlingMoves(gameState: GameState): Move[] {
  if (typeof gameState !== 'object' || gameState === null) {
    throw new TypeError('gameState must be a non-null object');
  }

  const { board, currentTurn, castlingRights } = gameState;

  const moves: Move[] = [];

  // [REQUIRED] Chess board: Black occupies rows 0-1, White occupies rows 6-7
  const backRank = currentTurn === 'white' ? WHITE_BACK_RANK : BLACK_BACK_RANK;
  const opponentColor: PieceColor = currentTurn === 'white' ? 'black' : 'white';

  // King must be on its start square
  const king = board[backRank][KING_START_COL];
  if (king === null || king === undefined) {
    return moves;
  }
  if (king.type !== 'king' || king.color !== currentTurn) {
    return moves;
  }

  // King must not be in check
  if (isKingInCheck(board, currentTurn)) {
    return moves;
  }

  const kingsideRight = currentTurn === 'white'
    ? castlingRights.whiteKingside
    : castlingRights.blackKingside;

  const queensideRight = currentTurn === 'white'
    ? castlingRights.whiteQueenside
    : castlingRights.blackQueenside;

  // Kingside castling
  if (kingsideRight) {
    const rook = board[backRank][KINGSIDE_ROOK_COL];
    const rookValid = rook !== null && rook !== undefined && rook.type === 'rook' && rook.color === currentTurn;

    if (rookValid) {
      // Squares between king (col 4) and kingside rook (col 7): cols 5, 6 must be empty
      const squaresBetweenEmpty =
        board[backRank][5] === null &&
        board[backRank][6] === null;

      if (squaresBetweenEmpty) {
        // King must not pass through or land on attacked squares: cols 5, 6
        const transitNotAttacked =
          !isSquareAttacked(board, backRank, 5, opponentColor) &&
          !isSquareAttacked(board, backRank, 6, opponentColor);

        if (transitNotAttacked) {
          // Simulate the move
          const simulatedBoard = cloneBoard(board);
          simulatedBoard[backRank][KINGSIDE_KING_DEST_COL] = king;
          simulatedBoard[backRank][KING_START_COL] = null;
          simulatedBoard[backRank][KINGSIDE_ROOK_DEST_COL] = rook;
          simulatedBoard[backRank][KINGSIDE_ROOK_COL] = null;

          if (!isKingInCheck(simulatedBoard, currentTurn)) {
            moves.push({
              from: { row: backRank, col: KING_START_COL },
              to: { row: backRank, col: KINGSIDE_KING_DEST_COL },
              isCastling: true,
            });
          }
        }
      }
    }
  }

  // Queenside castling
  if (queensideRight) {
    const rook = board[backRank][QUEENSIDE_ROOK_COL];
    const rookValid = rook !== null && rook !== undefined && rook.type === 'rook' && rook.color === currentTurn;

    if (rookValid) {
      // Squares between king (col 4) and queenside rook (col 0): cols 1, 2, 3 must be empty
      const squaresBetweenEmpty =
        board[backRank][1] === null &&
        board[backRank][2] === null &&
        board[backRank][3] === null;

      if (squaresBetweenEmpty) {
        // King must not pass through or land on attacked squares: cols 3, 2 (king travels e->d->c)
        const transitNotAttacked =
          !isSquareAttacked(board, backRank, 3, opponentColor) &&
          !isSquareAttacked(board, backRank, 2, opponentColor);

        if (transitNotAttacked) {
          // Simulate the move
          const simulatedBoard = cloneBoard(board);
          simulatedBoard[backRank][QUEENSIDE_KING_DEST_COL] = king;
          simulatedBoard[backRank][KING_START_COL] = null;
          simulatedBoard[backRank][QUEENSIDE_ROOK_DEST_COL] = rook;
          simulatedBoard[backRank][QUEENSIDE_ROOK_COL] = null;

          if (!isKingInCheck(simulatedBoard, currentTurn)) {
            moves.push({
              from: { row: backRank, col: KING_START_COL },
              to: { row: backRank, col: QUEENSIDE_KING_DEST_COL },
              isCastling: true,
            });
          }
        }
      }
    }
  }

  return moves;
}

export function isPromotionMove(piece: Piece, toRow: number): boolean {
  if (typeof piece !== 'object' || piece === null) {
    throw new TypeError('piece must be a non-null object');
  }
  if (typeof toRow !== 'number') {
    throw new TypeError('toRow must be a number');
  }

  if (piece.type !== 'pawn') {
    return false;
  }

  // CONVENTION: row 0 = rank 8 (Black back rank), row 7 = rank 1 (White back rank)
  // White pawn promotes at row 0 (WHITE_PROMOTION_ROW)
  // Black pawn promotes at row 7 (BLACK_PROMOTION_ROW)
  if (piece.color === 'white') {
    return toRow === WHITE_PROMOTION_ROW;
  } else {
    return toRow === BLACK_PROMOTION_ROW;
  }
}