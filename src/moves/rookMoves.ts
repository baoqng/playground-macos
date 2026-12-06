// bloom-deps:
import { Board, Position, Move, Piece } from '../types';

function validateBoard(board: Board): void {
  if (!Array.isArray(board)) {
    throw new TypeError('board must be an array');
  }
  if (board.length !== 8) {
    throw new Error('board must have exactly 8 rows');
  }
  for (let r = 0; r < 8; r++) {
    if (!Array.isArray(board[r])) {
      throw new TypeError(`board[${r}] must be an array`);
    }
    if (board[r].length !== 8) {
      throw new Error(`board[${r}] must have exactly 8 columns`);
    }
    for (let c = 0; c < 8; c++) {
      const cell = board[r][c];
      if (cell !== null) {
        if (typeof cell !== 'object') {
          throw new TypeError(`board[${r}][${c}] must be a Piece object or null`);
        }
        if (
          typeof (cell as Piece).type !== 'string' ||
          typeof (cell as Piece).color !== 'string'
        ) {
          throw new TypeError(`board[${r}][${c}] must be a valid Piece object or null`);
        }
      }
    }
  }
}

function validatePosition(position: Position): void {
  if (
    position === null ||
    position === undefined ||
    typeof position !== 'object'
  ) {
    throw new TypeError('position must be an object');
  }
  if (typeof position.row !== 'number' || typeof position.col !== 'number') {
    throw new TypeError('position.row and position.col must be numbers');
  }
  if (
    position.row < 0 ||
    position.row > 7 ||
    position.col < 0 ||
    position.col > 7
  ) {
    throw new Error('position.row and position.col must be in range [0, 7]');
  }
}

export function getRookMoves(board: Board, position: Position): Move[] {
  validateBoard(board);
  validatePosition(position);

  const piece = board[position.row][position.col];

  if (piece === null) {
    throw new Error('board[position.row][position.col] must not be null');
  }

  if (typeof piece !== 'object') {
    throw new TypeError('board[position.row][position.col] must be a Piece object');
  }

  if (piece.type !== 'rook') {
    throw new Error(`board[position.row][position.col].type must be 'rook', got '${piece.type}'`);
  }

  if (piece.color !== 'white' && piece.color !== 'black') {
    throw new Error(
      `board[position.row][position.col].color must be 'white' or 'black', got '${piece.color}'`
    );
  }

  const rookColor = piece.color;
  const moves: Move[] = [];

  // Four directions: up, down, left, right
  const directions: [number, number][] = [
    [-1, 0], // up (decreasing row)
    [1, 0],  // down (increasing row)
    [0, -1], // left (decreasing col)
    [0, 1],  // right (increasing col)
  ];

  for (const [dRow, dCol] of directions) {
    let r = position.row + dRow;
    let c = position.col + dCol;

    while (r >= 0 && r <= 7 && c >= 0 && c <= 7) {
      const targetCell = board[r][c];

      if (targetCell === null) {
        // Empty square — valid move
        moves.push({
          from: { row: position.row, col: position.col },
          to: { row: r, col: c },
          capture: null,
        });
      } else {
        // Occupied square
        if (targetCell.color !== rookColor) {
          // Opponent piece — capture and stop
          moves.push({
            from: { row: position.row, col: position.col },
            to: { row: r, col: c },
            capture: targetCell,
          });
        }
        // Friendly piece — blocked, stop sliding
        break;
      }

      r += dRow;
      c += dCol;
    }
  }

  return moves;
}