import { Board, Square, Move, Piece, GameState, Color, PieceType } from '../types/chess-types';
import { getPieceAt, isValidSquare } from './board-utils';

function normalizeSquare(sq: any): any {
  if (sq == null) return sq;
  if (typeof sq.file === 'number' && typeof sq.rank === 'number') {
    return { row: sq.rank, col: sq.file, file: sq.file, rank: sq.rank };
  }
  if (typeof sq.row === 'number' && typeof sq.col === 'number') {
    return { row: sq.row, col: sq.col, file: sq.col, rank: sq.row };
  }
  return sq;
}

function isValidSq(sq: any): boolean {
  const r = sq.row != null ? sq.row : sq.rank;
  const c = sq.col != null ? sq.col : sq.file;
  return r >= 0 && r < 8 && c >= 0 && c < 8;
}

function getPieceAtBoard(board: any, sq: any): any {
  const r = sq.row != null ? sq.row : sq.rank;
  const c = sq.col != null ? sq.col : sq.file;
  if (r < 0 || r >= 8 || c < 0 || c >= 8) return null;
  if (!board[r]) return null;
  return board[r][c] || null;
}

function resolveColor(color: any): string {
  if (typeof color === 'string') return color;
  if (color === Color.White) return 'white';
  if (color === Color.Black) return 'black';
  return String(color);
}

function resolveType(type: any): string {
  if (typeof type === 'string') return type;
  if (type === PieceType.Pawn) return 'pawn';
  if (type === PieceType.Knight) return 'knight';
  if (type === PieceType.Bishop) return 'bishop';
  if (type === PieceType.Rook) return 'rook';
  if (type === PieceType.Queen) return 'queen';
  if (type === PieceType.King) return 'king';
  return String(type);
}

function makeMoveSquare(row: number, col: number): any {
  return { row, col, file: col, rank: row };
}

function isSquareValid(sq: any): boolean {
  return sq.row >= 0 && sq.row < 8 && sq.col >= 0 && sq.col < 8;
}

export function getPseudoLegalMoves(state: any, square: any): any[] {
  if (!state || !state.board) {
    throw new TypeError('state must be a valid GameState object');
  }
  if (square == null) {
    throw new TypeError('square must be a valid Square object with row and col numbers');
  }

  const sq = normalizeSquare(square);
  if (sq.row == null || sq.col == null) {
    throw new TypeError('square must be a valid Square object with row and col numbers');
  }

  const board = state.board;
  const piece = getPieceAtBoard(board, sq);
  if (!piece) {
    return [];
  }

  const pieceType = resolveType(piece.type);
  const enPassantSquare = state.enPassantSquare || state.enPassant || null;

  switch (pieceType) {
    case 'pawn':
      return getPawnMoves(board, sq, piece, enPassantSquare);
    case 'knight':
      return getKnightMoves(board, sq, piece);
    case 'bishop':
      return getBishopMoves(board, sq, piece);
    case 'rook':
      return getRookMoves(board, sq, piece);
    case 'queen':
      return getQueenMoves(board, sq, piece);
    case 'king':
      return getKingMoves(board, sq, piece);
    default:
      return [];
  }
}

export function getPawnMoves(
  board: any,
  square: any,
  piece: any,
  enPassantSquare: any
): any[] {
  if (!board) {
    throw new TypeError('board must be a valid Board');
  }
  if (!square) {
    throw new TypeError('square must be a valid Square object');
  }
  if (!piece) {
    throw new TypeError('piece must be a valid Piece object');
  }

  const moves: any[] = [];
  const { row, col } = square;
  const color = resolveColor(piece.color);
  const direction = color === 'white' ? 1 : -1;
  const startingRow = color === 'white' ? 1 : 6;
  const promotionRow = color === 'white' ? 7 : 0;

  // Single square advance
  const singleRow = row + direction;
  const singleCol = col;
  if (singleRow >= 0 && singleRow < 8) {
    const targetPiece = getPieceAtBoard(board, { row: singleRow, col: singleCol });
    if (!targetPiece) {
      if (singleRow === promotionRow) {
        const promotionPieces = ['queen', 'rook', 'bishop', 'knight'];
        for (const promoteTo of promotionPieces) {
          moves.push({
            from: makeMoveSquare(row, col),
            to: makeMoveSquare(singleRow, singleCol),
            piece,
            isPromotion: true,
            promotionPiece: promoteTo
          });
        }
      } else {
        moves.push({
          from: makeMoveSquare(row, col),
          to: makeMoveSquare(singleRow, singleCol),
          piece
        });

        // Double square advance from starting row
        if (row === startingRow) {
          const doubleRow = row + 2 * direction;
          if (doubleRow >= 0 && doubleRow < 8) {
            const doubleTargetPiece = getPieceAtBoard(board, { row: doubleRow, col });
            if (!doubleTargetPiece) {
              moves.push({
                from: makeMoveSquare(row, col),
                to: makeMoveSquare(doubleRow, col),
                piece
              });
            }
          }
        }
      }
    }
  }

  // Diagonal captures
  const captureCols = [col - 1, col + 1];
  for (const captureCol of captureCols) {
    const captureRow = row + direction;
    if (captureRow >= 0 && captureRow < 8 && captureCol >= 0 && captureCol < 8) {
      const targetPiece = getPieceAtBoard(board, { row: captureRow, col: captureCol });
      if (targetPiece && resolveColor(targetPiece.color) !== color) {
        if (captureRow === promotionRow) {
          const promotionPieces = ['queen', 'rook', 'bishop', 'knight'];
          for (const promoteTo of promotionPieces) {
            moves.push({
              from: makeMoveSquare(row, col),
              to: makeMoveSquare(captureRow, captureCol),
              piece,
              capturedPiece: targetPiece,
              isPromotion: true,
              promotionPiece: promoteTo
            });
          }
        } else {
          moves.push({
            from: makeMoveSquare(row, col),
            to: makeMoveSquare(captureRow, captureCol),
            piece,
            capturedPiece: targetPiece
          });
        }
      }

      // En passant capture
      if (enPassantSquare != null) {
        const epSq = normalizeSquare(enPassantSquare);
        if (captureRow === epSq.row && captureCol === epSq.col) {
          const capturedPawnSquare = { row, col: captureCol };
          const capturedPawn = getPieceAtBoard(board, capturedPawnSquare);
          if (capturedPawn && resolveColor(capturedPawn.color) !== color && resolveType(capturedPawn.type) === 'pawn') {
            moves.push({
              from: makeMoveSquare(row, col),
              to: makeMoveSquare(captureRow, captureCol),
              piece,
              capturedPiece: capturedPawn,
              isEnPassant: true
            });
          }
        }
      }
    }
  }

  return moves;
}

export function getKnightMoves(board: any, square: any, piece: any): any[] {
  if (!board) {
    throw new TypeError('board must be a valid Board');
  }
  if (!square) {
    throw new TypeError('square must be a valid Square object');
  }
  if (!piece) {
    throw new TypeError('piece must be a valid Piece object');
  }

  const moves: any[] = [];
  const { row, col } = square;
  const color = resolveColor(piece.color);
  const knightOffsets: [number, number][] = [
    [-2, -1], [-2, 1],
    [-1, -2], [-1, 2],
    [1, -2],  [1, 2],
    [2, -1],  [2, 1]
  ];

  for (const [rowOffset, colOffset] of knightOffsets) {
    const targetRow = row + rowOffset;
    const targetCol = col + colOffset;
    if (targetRow >= 0 && targetRow < 8 && targetCol >= 0 && targetCol < 8) {
      const targetPiece = getPieceAtBoard(board, { row: targetRow, col: targetCol });
      if (!targetPiece || resolveColor(targetPiece.color) !== color) {
        moves.push({
          from: makeMoveSquare(row, col),
          to: makeMoveSquare(targetRow, targetCol),
          piece,
          capturedPiece: targetPiece || undefined
        });
      }
    }
  }

  return moves;
}

export function getSlidingMoves(
  board: any,
  square: any,
  piece: any,
  directions: [number, number][]
): any[] {
  if (!board) {
    throw new TypeError('board must be a valid Board');
  }
  if (!square) {
    throw new TypeError('square must be a valid Square object');
  }
  if (!piece) {
    throw new TypeError('piece must be a valid Piece object');
  }
  if (!Array.isArray(directions)) {
    throw new TypeError('directions must be an array of [number, number] tuples');
  }

  const moves: any[] = [];
  const { row, col } = square;
  const color = resolveColor(piece.color);

  for (const [rowDir, colDir] of directions) {
    let currentRow = row + rowDir;
    let currentCol = col + colDir;

    while (currentRow >= 0 && currentRow < 8 && currentCol >= 0 && currentCol < 8) {
      const targetPiece = getPieceAtBoard(board, { row: currentRow, col: currentCol });

      if (!targetPiece) {
        moves.push({
          from: makeMoveSquare(row, col),
          to: makeMoveSquare(currentRow, currentCol),
          piece
        });
      } else if (resolveColor(targetPiece.color) !== color) {
        moves.push({
          from: makeMoveSquare(row, col),
          to: makeMoveSquare(currentRow, currentCol),
          piece,
          capturedPiece: targetPiece
        });
        break;
      } else {
        break;
      }

      currentRow += rowDir;
      currentCol += colDir;
    }
  }

  return moves;
}

export function getBishopMoves(board: any, square: any, piece: any): any[] {
  if (!board) {
    throw new TypeError('board must be a valid Board');
  }
  if (!square) {
    throw new TypeError('square must be a valid Square object');
  }
  if (!piece) {
    throw new TypeError('piece must be a valid Piece object');
  }

  const directions: [number, number][] = [
    [-1, -1], [-1, 1],
    [1, -1],  [1, 1]
  ];
  return getSlidingMoves(board, square, piece, directions);
}

export function getRookMoves(board: any, square: any, piece: any): any[] {
  if (!board) {
    throw new TypeError('board must be a valid Board');
  }
  if (!square) {
    throw new TypeError('square must be a valid Square object');
  }
  if (!piece) {
    throw new TypeError('piece must be a valid Piece object');
  }

  const directions: [number, number][] = [
    [-1, 0], [1, 0],
    [0, -1], [0, 1]
  ];
  return getSlidingMoves(board, square, piece, directions);
}

export function getQueenMoves(board: any, square: any, piece: any): any[] {
  if (!board) {
    throw new TypeError('board must be a valid Board');
  }
  if (!square) {
    throw new TypeError('square must be a valid Square object');
  }
  if (!piece) {
    throw new TypeError('piece must be a valid Piece object');
  }

  const directions: [number, number][] = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1],           [0, 1],
    [1, -1],  [1, 0],  [1, 1]
  ];
  return getSlidingMoves(board, square, piece, directions);
}

export function getKingMoves(board: any, square: any, piece: any): any[] {
  if (!board) {
    throw new TypeError('board must be a valid Board');
  }
  if (!square) {
    throw new TypeError('square must be a valid Square object');
  }
  if (!piece) {
    throw new TypeError('piece must be a valid Piece object');
  }

  const moves: any[] = [];
  const { row, col } = square;
  const color = resolveColor(piece.color);
  const kingOffsets: [number, number][] = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1],           [0, 1],
    [1, -1],  [1, 0],  [1, 1]
  ];

  for (const [rowOffset, colOffset] of kingOffsets) {
    const targetRow = row + rowOffset;
    const targetCol = col + colOffset;
    if (targetRow >= 0 && targetRow < 8 && targetCol >= 0 && targetCol < 8) {
      const targetPiece = getPieceAtBoard(board, { row: targetRow, col: targetCol });
      if (!targetPiece || resolveColor(targetPiece.color) !== color) {
        moves.push({
          from: makeMoveSquare(row, col),
          to: makeMoveSquare(targetRow, targetCol),
          piece,
          capturedPiece: targetPiece || undefined
        });
      }
    }
  }

  return moves;
}

export function getAllPseudoLegalMoves(state: any, color: any): any[] {
  if (!state || !state.board) {
    throw new TypeError('state must be a valid GameState object');
  }

  const resolvedColor = resolveColor(color);
  const moves: any[] = [];
  const board = state.board;

  for (let row = 0; row < board.length; row++) {
    if (!board[row]) continue;
    for (let col = 0; col < board[row].length; col++) {
      const piece = board[row][col];
      if (piece && resolveColor(piece.color) === resolvedColor) {
        const square = makeMoveSquare(row, col);
        const pieceMoves = getPseudoLegalMoves(state, square);
        moves.push(...pieceMoves);
      }
    }
  }

  return moves;
}