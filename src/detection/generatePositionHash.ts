// bloom-deps:
import { GameState, Piece, Color, PieceType, CastlingRights, Square } from '../types';

const VALID_COLORS: ReadonlySet<string> = new Set(['white', 'black']);
const VALID_PIECE_TYPES: ReadonlySet<string> = new Set(['pawn', 'knight', 'bishop', 'rook', 'queen', 'king']);

const PIECE_SYMBOL_MAP: Record<Color, Record<PieceType, string>> = {
  white: {
    pawn: 'P',
    knight: 'N',
    bishop: 'B',
    rook: 'R',
    queen: 'Q',
    king: 'K',
  },
  black: {
    pawn: 'p',
    knight: 'n',
    bishop: 'b',
    rook: 'r',
    queen: 'q',
    king: 'k',
  },
};

function validateBoard(board: unknown): void {
  if (!Array.isArray(board)) {
    throw new Error('gameState.board must be an array');
  }
  if (board.length !== 8) {
    throw new Error(`gameState.board must have 8 rows, got ${board.length}`);
  }
  for (let row = 0; row < 8; row++) {
    if (!Array.isArray(board[row])) {
      throw new Error(`gameState.board[${row}] must be an array`);
    }
    if ((board[row] as unknown[]).length !== 8) {
      throw new Error(`gameState.board[${row}] must have 8 columns, got ${(board[row] as unknown[]).length}`);
    }
    for (let col = 0; col < 8; col++) {
      const cell = (board[row] as unknown[])[col];
      if (cell !== null) {
        validatePiece(cell, row, col);
      }
    }
  }
}

function validatePiece(piece: unknown, row: number, col: number): void {
  if (typeof piece !== 'object' || piece === null) {
    throw new Error(`Invalid piece at [${row}][${col}]: must be an object or null`);
  }
  const p = piece as Record<string, unknown>;
  if (typeof p['color'] !== 'string' || !VALID_COLORS.has(p['color'] as string)) {
    throw new Error(`Invalid piece color "${p['color']}" at [${row}][${col}]: must be 'white' or 'black'`);
  }
  if (typeof p['type'] !== 'string' || !VALID_PIECE_TYPES.has(p['type'] as string)) {
    throw new Error(`Invalid piece type "${p['type']}" at [${row}][${col}]: must be one of pawn|knight|bishop|rook|queen|king`);
  }
}

function validateCurrentTurn(currentTurn: unknown): void {
  if (currentTurn !== 'white' && currentTurn !== 'black') {
    throw new TypeError(`gameState.currentTurn must be 'white' or 'black', got "${currentTurn}"`);
  }
}

function validateCastlingRights(castlingRights: unknown): void {
  if (typeof castlingRights !== 'object' || castlingRights === null) {
    throw new TypeError('gameState.castlingRights must be an object');
  }
  const cr = castlingRights as Record<string, unknown>;
  const keys: (keyof CastlingRights)[] = ['whiteKingside', 'whiteQueenside', 'blackKingside', 'blackQueenside'];
  for (const key of keys) {
    if (typeof cr[key] !== 'boolean') {
      throw new Error(`gameState.castlingRights.${key} must be a boolean, got ${typeof cr[key]}`);
    }
  }
}

function validateEnPassantTarget(enPassantTarget: unknown): void {
  if (enPassantTarget === null) {
    return;
  }
  if (typeof enPassantTarget !== 'object') {
    throw new TypeError('gameState.enPassantTarget must be a Square object or null');
  }
  const ep = enPassantTarget as Record<string, unknown>;
  if (typeof ep['row'] !== 'number' || !Number.isInteger(ep['row']) || ep['row'] < 0 || ep['row'] > 7) {
    throw new Error(`gameState.enPassantTarget.row must be an integer 0-7, got ${ep['row']}`);
  }
  if (typeof ep['col'] !== 'number' || !Number.isInteger(ep['col']) || ep['col'] < 0 || ep['col'] > 7) {
    throw new Error(`gameState.enPassantTarget.col must be an integer 0-7, got ${ep['col']}`);
  }
}

function encodePiece(piece: Piece): string {
  return PIECE_SYMBOL_MAP[piece.color][piece.type];
}

function encodeCastlingRights(castlingRights: CastlingRights): string {
  let result = '';
  if (castlingRights.whiteKingside) result += 'K';
  if (castlingRights.whiteQueenside) result += 'Q';
  if (castlingRights.blackKingside) result += 'k';
  if (castlingRights.blackQueenside) result += 'q';
  if (result === '') result = '-';
  return result;
}

function encodeEnPassant(enPassantTarget: Square | null): string {
  if (enPassantTarget === null) {
    return '-';
  }
  const file = String.fromCharCode('a'.charCodeAt(0) + enPassantTarget.col);
  const rank = String(enPassantTarget.row + 1);
  return `${file}${rank}`;
}

export function generatePositionHash(gameState: GameState): string {
  validateBoard(gameState.board);
  validateCurrentTurn(gameState.currentTurn);
  validateCastlingRights(gameState.castlingRights);
  validateEnPassantTarget(gameState.enPassantTarget);

  const boardParts: string[] = [];
  for (let row = 0; row < 8; row++) {
    let emptyCount = 0;
    let rowStr = '';
    for (let col = 0; col < 8; col++) {
      const cell = gameState.board[row][col];
      if (cell === null) {
        emptyCount++;
      } else {
        if (emptyCount > 0) {
          rowStr += String(emptyCount);
          emptyCount = 0;
        }
        rowStr += encodePiece(cell as Piece);
      }
    }
    if (emptyCount > 0) {
      rowStr += String(emptyCount);
    }
    boardParts.push(rowStr);
  }

  const boardStr = boardParts.join('/');
  const turnStr = gameState.currentTurn === 'white' ? 'w' : 'b';
  const castlingStr = encodeCastlingRights(gameState.castlingRights);
  const enPassantStr = encodeEnPassant(gameState.enPassantTarget);

  return `${boardStr}|${turnStr}|${castlingStr}|${enPassantStr}`;
}