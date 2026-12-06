// bloom-deps:
import { Board, GameState, Piece } from '../types';

const VALID_PIECE_TYPES = new Set(['pawn', 'knight', 'bishop', 'rook', 'queen', 'king']);
const VALID_COLORS = new Set(['white', 'black']);

const PIECE_SYMBOLS: Record<string, string> = {
  pawn: 'p',
  knight: 'n',
  bishop: 'b',
  rook: 'r',
  queen: 'q',
  king: 'k',
};

const FILE_LETTERS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

function validateBoard(board: Board): void {
  if (!Array.isArray(board)) {
    throw new TypeError('board must be an 8×8 2D array');
  }
  if (board.length !== 8) {
    throw new TypeError('board must have exactly 8 rows');
  }
  for (let row = 0; row < 8; row++) {
    if (!Array.isArray(board[row])) {
      throw new TypeError(`board[${row}] must be an array`);
    }
    if (board[row].length !== 8) {
      throw new TypeError(`board[${row}] must have exactly 8 columns`);
    }
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (piece !== null && piece !== undefined) {
        if (typeof piece !== 'object') {
          throw new TypeError(`board[${row}][${col}] must be a Piece object or null`);
        }
        if (!VALID_PIECE_TYPES.has(piece.type)) {
          throw new TypeError(
            `board[${row}][${col}] has invalid piece type: '${piece.type}'. ` +
            `Must be one of: ${[...VALID_PIECE_TYPES].join(', ')}`
          );
        }
        if (!VALID_COLORS.has(piece.color)) {
          throw new TypeError(
            `board[${row}][${col}] has invalid piece color: '${piece.color}'. ` +
            `Must be one of: ${[...VALID_COLORS].join(', ')}`
          );
        }
      }
    }
  }
}

function validateGameState(gameState: GameState): void {
  if (gameState === null || gameState === undefined) {
    throw new TypeError('gameState must not be null or undefined');
  }
  if (typeof gameState !== 'object') {
    throw new TypeError('gameState must be an object');
  }

  if (gameState.currentTurn !== 'white' && gameState.currentTurn !== 'black') {
    throw new TypeError(
      `gameState.currentTurn must be 'white' or 'black', got: '${gameState.currentTurn}'`
    );
  }

  const cr = gameState.castlingRights;
  if (cr === null || cr === undefined || typeof cr !== 'object') {
    throw new TypeError('gameState.castlingRights must be an object');
  }
  const requiredCastlingProps = ['whiteKingside', 'whiteQueenside', 'blackKingside', 'blackQueenside'];
  for (const prop of requiredCastlingProps) {
    if (typeof (cr as Record<string, unknown>)[prop] !== 'boolean') {
      throw new TypeError(`gameState.castlingRights.${prop} must be a boolean`);
    }
  }

  if (gameState.enPassantTarget !== null && gameState.enPassantTarget !== undefined) {
    const ep = gameState.enPassantTarget;
    if (typeof ep !== 'object') {
      throw new TypeError('gameState.enPassantTarget must be a Position object or null');
    }
    if (typeof ep.row !== 'number' || typeof ep.col !== 'number') {
      throw new TypeError('gameState.enPassantTarget row and col must be numbers');
    }
    if (ep.row < 0 || ep.row > 7) {
      throw new RangeError(
        `gameState.enPassantTarget.row must be in [0,7], got: ${ep.row}`
      );
    }
    if (ep.col < 0 || ep.col > 7) {
      throw new RangeError(
        `gameState.enPassantTarget.col must be in [0,7], got: ${ep.col}`
      );
    }
  }
}

function encodePiecePlacement(board: Board): string {
  const ranks: string[] = [];

  for (let row = 0; row < 8; row++) {
    let rankStr = '';
    let emptyCount = 0;

    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (piece === null || piece === undefined) {
        emptyCount++;
      } else {
        if (emptyCount > 0) {
          rankStr += emptyCount.toString();
          emptyCount = 0;
        }
        const symbol = PIECE_SYMBOLS[piece.type];
        rankStr += piece.color === 'white' ? symbol.toUpperCase() : symbol;
      }
    }

    if (emptyCount > 0) {
      rankStr += emptyCount.toString();
    }

    ranks.push(rankStr);
  }

  return ranks.join('/');
}

function encodeActiveColor(currentTurn: 'white' | 'black'): string {
  return currentTurn === 'white' ? 'w' : 'b';
}

function encodeCastlingRights(castlingRights: GameState['castlingRights']): string {
  let result = '';
  if (castlingRights.whiteKingside) result += 'K';
  if (castlingRights.whiteQueenside) result += 'Q';
  if (castlingRights.blackKingside) result += 'k';
  if (castlingRights.blackQueenside) result += 'q';
  return result.length > 0 ? result : '-';
}

function encodeEnPassantTarget(enPassantTarget: GameState['enPassantTarget']): string {
  if (enPassantTarget === null || enPassantTarget === undefined) {
    return '-';
  }

  const file = FILE_LETTERS[enPassantTarget.col];
  // row 0 = rank 8, row 7 = rank 1
  const rank = (8 - enPassantTarget.row).toString();
  return `${file}${rank}`;
}

export function boardToFEN(board: Board, gameState: GameState): string {
  validateBoard(board);
  validateGameState(gameState);

  const piecePlacement = encodePiecePlacement(board);
  const activeColor = encodeActiveColor(gameState.currentTurn);
  const castlingRights = encodeCastlingRights(gameState.castlingRights);
  const enPassantTarget = encodeEnPassantTarget(gameState.enPassantTarget);

  return `${piecePlacement} ${activeColor} ${castlingRights} ${enPassantTarget}`;
}