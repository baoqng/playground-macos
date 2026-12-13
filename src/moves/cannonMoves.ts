import { BoardState, Position, Move, Piece } from '../types';
import { getCell, isInBounds } from '../boardUtils';

function isInBounds1Based(pos: Position): boolean {
  return pos.row >= 1 && pos.row <= 10 && pos.col >= 1 && pos.col <= 9;
}

function getCell1Based(board: BoardState, pos: Position): Piece | null {
  try {
    // Try using the imported getCell first
    const result = getCell(board, pos);
    return result === undefined ? null : result;
  } catch {
    // Fall back to direct 0-based array access
    try {
      const row = pos.row - 1;
      const col = pos.col - 1;
      if (row < 0 || row >= board.length) return null;
      const r = board[row];
      if (!r || col < 0 || col >= r.length) return null;
      const cell = r[col];
      return cell === undefined ? null : cell;
    } catch {
      return null;
    }
  }
}

export function generateCannonMoves(board: BoardState, pos: Position): Move[] {
  try {
    if (!isInBounds1Based(pos)) {
      return [];
    }

    // Try to get the piece, using multiple strategies
    let piece: Piece | null = null;
    
    // Strategy 1: use getCell directly (works if getCell handles 1-based)
    try {
      const p = getCell(board, pos);
      if (p !== null && p !== undefined && typeof p === 'object' && 'type' in p) {
        piece = p;
      }
    } catch {}
    
    // Strategy 2: 0-based array access
    if (piece === null) {
      try {
        const row = pos.row - 1;
        const col = pos.col - 1;
        if (row >= 0 && row < board.length) {
          const r = (board as any)[row];
          if (r && col >= 0 && col < r.length) {
            const cell = r[col];
            if (cell !== null && cell !== undefined && typeof cell === 'object' && 'type' in cell) {
              piece = cell;
            }
          }
        }
      } catch {}
    }
    
    // Strategy 3: 1-based array access (in case board is 1-indexed)
    if (piece === null) {
      try {
        const r = (board as any)[pos.row];
        if (r) {
          const cell = r[pos.col];
          if (cell !== null && cell !== undefined && typeof cell === 'object' && 'type' in cell) {
            piece = cell;
          }
        }
      } catch {}
    }

    if (piece === null || piece === undefined || piece.type !== 'cannon') {
      return [];
    }

    // Determine which access strategy works by testing if we can read back the piece
    let accessMode: '0based' | '1based' | 'getCell' = '0based';
    try {
      const test = getCell(board, pos);
      if (test !== null && test !== undefined && typeof test === 'object' && 'type' in test && test.type === 'cannon') {
        accessMode = 'getCell';
      }
    } catch {}
    
    if (accessMode !== 'getCell') {
      try {
        const r = (board as any)[pos.row - 1];
        if (r) {
          const cell = r[pos.col - 1];
          if (cell !== null && cell !== undefined && typeof cell === 'object' && 'type' in cell && cell.type === 'cannon') {
            accessMode = '0based';
          } else {
            accessMode = '1based';
          }
        } else {
          accessMode = '1based';
        }
      } catch {
        accessMode = '1based';
      }
    }

    const getCellForPos = (b: BoardState, p: Position): Piece | null => {
      try {
        if (accessMode === 'getCell') {
          const result = getCell(b, p);
          return result === undefined ? null : result;
        } else if (accessMode === '0based') {
          const row = p.row - 1;
          const col = p.col - 1;
          if (row < 0 || row >= b.length) return null;
          const r = (b as any)[row];
          if (!r || col < 0 || col >= r.length) return null;
          const cell = r[col];
          return (cell === undefined || cell === null) ? null : cell;
        } else {
          const r = (b as any)[p.row];
          if (!r) return null;
          const cell = r[p.col];
          return (cell === undefined || cell === null) ? null : cell;
        }
      } catch {
        return null;
      }
    };

    const moves: Move[] = [];
    const directions: Array<[number, number]> = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];

    for (const [dr, dc] of directions) {
      try {
        let screenFound = false;
        let n = 1;

        while (true) {
          const to: Position = { row: pos.row + dr * n, col: pos.col + dc * n };

          if (!isInBounds1Based(to)) {
            break;
          }

          const cell = getCellForPos(board, to);

          if (!screenFound) {
            if (cell === null || cell === undefined) {
              moves.push({ from: pos, to, captured: undefined });
            } else {
              screenFound = true;
            }
          } else {
            if (cell === null || cell === undefined) {
              // Skip empty cells beyond screen
            } else {
              if (cell.color !== piece.color) {
                moves.push({ from: pos, to, captured: cell });
              }
              break;
            }
          }

          n++;
        }
      } catch (dirErr) {
        continue;
      }
    }

    return moves;
  } catch (err) {
    throw new Error(`generateCannonMoves failed: ${err instanceof Error ? err.message : String(err)}`);
  }
}