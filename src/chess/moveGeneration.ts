import { Board, Position } from './types';

function isInBounds(row: number, col: number): boolean {
  return row >= 0 && row < 8 && col >= 0 && col < 8;
}

export function getRawMoves(board: Board, position: Position): Position[] {
  if (typeof board === 'undefined' || board === null) {
    throw new TypeError('board must be a valid Board');
  }
  if (typeof position === 'undefined' || position === null) {
    throw new TypeError('position must be a valid Position');
  }

  const { row, col } = position;

  if (!isInBounds(row, col)) {
    throw new Error(`Position (${row}, ${col}) is out of bounds`);
  }

  const piece = board[row][col];
  if (piece === null || typeof piece === 'undefined') {
    return [];
  }

  const moves: Position[] = [];

  switch (piece.type) {
    case 'pawn': {
      // White moves toward row 0, Black moves toward row 7
      const direction = piece.color === 'white' ? -1 : 1;
      const startRow = piece.color === 'white' ? 6 : 1;

      // Single push
      const singlePushRow = row + direction;
      if (isInBounds(singlePushRow, col) && board[singlePushRow][col] === null) {
        moves.push({ row: singlePushRow, col });

        // Double push from start row
        if (row === startRow) {
          const doublePushRow = row + direction * 2;
          if (isInBounds(doublePushRow, col) && board[doublePushRow][col] === null) {
            moves.push({ row: doublePushRow, col });
          }
        }
      }

      // Pawn captures (diagonal attacks)
      const captureRow = row + direction;
      for (const captureColOffset of [-1, 1]) {
        const captureCol = col + captureColOffset;
        if (isInBounds(captureRow, captureCol)) {
          const target = board[captureRow][captureCol];
          if (target !== null && typeof target !== 'undefined' && target.color !== piece.color) {
            moves.push({ row: captureRow, col: captureCol });
          }
        }
      }

      break;
    }

    case 'rook': {
      const rookDirections = [
        { dr: -1, dc: 0 },
        { dr: 1, dc: 0 },
        { dr: 0, dc: -1 },
        { dr: 0, dc: 1 },
      ];
      for (const { dr, dc } of rookDirections) {
        let r = row + dr;
        let c = col + dc;
        while (isInBounds(r, c)) {
          const target = board[r][c];
          if (target === null) {
            moves.push({ row: r, col: c });
          } else {
            if (target.color !== piece.color) {
              moves.push({ row: r, col: c });
            }
            break;
          }
          r += dr;
          c += dc;
        }
      }
      break;
    }

    case 'bishop': {
      const bishopDirections = [
        { dr: -1, dc: -1 },
        { dr: -1, dc: 1 },
        { dr: 1, dc: -1 },
        { dr: 1, dc: 1 },
      ];
      for (const { dr, dc } of bishopDirections) {
        let r = row + dr;
        let c = col + dc;
        while (isInBounds(r, c)) {
          const target = board[r][c];
          if (target === null) {
            moves.push({ row: r, col: c });
          } else {
            if (target.color !== piece.color) {
              moves.push({ row: r, col: c });
            }
            break;
          }
          r += dr;
          c += dc;
        }
      }
      break;
    }

    case 'queen': {
      const queenDirections = [
        { dr: -1, dc: 0 },
        { dr: 1, dc: 0 },
        { dr: 0, dc: -1 },
        { dr: 0, dc: 1 },
        { dr: -1, dc: -1 },
        { dr: -1, dc: 1 },
        { dr: 1, dc: -1 },
        { dr: 1, dc: 1 },
      ];
      for (const { dr, dc } of queenDirections) {
        let r = row + dr;
        let c = col + dc;
        while (isInBounds(r, c)) {
          const target = board[r][c];
          if (target === null) {
            moves.push({ row: r, col: c });
          } else {
            if (target.color !== piece.color) {
              moves.push({ row: r, col: c });
            }
            break;
          }
          r += dr;
          c += dc;
        }
      }
      break;
    }

    case 'knight': {
      const knightOffsets = [
        { dr: -2, dc: -1 },
        { dr: -2, dc: 1 },
        { dr: -1, dc: -2 },
        { dr: -1, dc: 2 },
        { dr: 1, dc: -2 },
        { dr: 1, dc: 2 },
        { dr: 2, dc: -1 },
        { dr: 2, dc: 1 },
      ];
      for (const { dr, dc } of knightOffsets) {
        const r = row + dr;
        const c = col + dc;
        if (isInBounds(r, c)) {
          const target = board[r][c];
          if (target === null || target.color !== piece.color) {
            moves.push({ row: r, col: c });
          }
        }
      }
      break;
    }

    case 'king': {
      const kingOffsets = [
        { dr: -1, dc: -1 },
        { dr: -1, dc: 0 },
        { dr: -1, dc: 1 },
        { dr: 0, dc: -1 },
        { dr: 0, dc: 1 },
        { dr: 1, dc: -1 },
        { dr: 1, dc: 0 },
        { dr: 1, dc: 1 },
      ];
      for (const { dr, dc } of kingOffsets) {
        const r = row + dr;
        const c = col + dc;
        if (isInBounds(r, c)) {
          const target = board[r][c];
          if (target === null || target.color !== piece.color) {
            moves.push({ row: r, col: c });
          }
        }
      }
      break;
    }

    default: {
      const _exhaustive: never = piece.type;
      throw new Error(`Unknown piece type: ${_exhaustive}`);
    }
  }

  return moves;
}