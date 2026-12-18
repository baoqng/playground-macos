// bloom-deps:
import { Board, Position, Color } from '../types';
import { getPieceMoves } from '../moves/getPieceMoves';

function inBounds(row: number, col: number): boolean {
  return row >= 0 && row <= 9 && col >= 0 && col <= 8;
}

function positionsEqual(a: Position, b: Position): boolean {
  return a.row === b.row && a.col === b.col;
}

function rawGeometricReach(board: Board, pos: Position): Position[] {
  const piece = board[pos.row][pos.col];
  if (!piece) return [];

  const results: Position[] = [];
  const { row, col } = pos;
  const color = piece.color;

  switch (piece.type) {
    case 'general': {
      const palaceRows = color === 'red' ? [7, 8, 9] : [0, 1, 2];
      const palaceCols = [3, 4, 5];
      const steps = [[-1, 0], [1, 0], [0, -1], [0, 1]];
      for (const [dr, dc] of steps) {
        const nr = row + dr;
        const nc = col + dc;
        if (
          inBounds(nr, nc) &&
          palaceRows.includes(nr) &&
          palaceCols.includes(nc)
        ) {
          results.push({ row: nr, col: nc });
        }
      }
      break;
    }

    case 'advisor': {
      const palaceRows = color === 'red' ? [7, 8, 9] : [0, 1, 2];
      const palaceCols = [3, 4, 5];
      const steps = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
      for (const [dr, dc] of steps) {
        const nr = row + dr;
        const nc = col + dc;
        if (
          inBounds(nr, nc) &&
          palaceRows.includes(nr) &&
          palaceCols.includes(nc)
        ) {
          results.push({ row: nr, col: nc });
        }
      }
      break;
    }

    case 'elephant': {
      const allowedRows = color === 'red' ? [5, 6, 7, 8, 9] : [0, 1, 2, 3, 4];
      const steps = [[-2, -2], [-2, 2], [2, -2], [2, 2]];
      for (const [dr, dc] of steps) {
        const nr = row + dr;
        const nc = col + dc;
        const midR = row + dr / 2;
        const midC = col + dc / 2;
        if (
          inBounds(nr, nc) &&
          allowedRows.includes(nr) &&
          board[midR][midC] === null
        ) {
          results.push({ row: nr, col: nc });
        }
      }
      break;
    }

    case 'horse': {
      const directions = [
        { leg: [-1, 0], ends: [[-2, -1], [-2, 1]] },
        { leg: [1, 0], ends: [[2, -1], [2, 1]] },
        { leg: [0, -1], ends: [[-1, -2], [1, -2]] },
        { leg: [0, 1], ends: [[-1, 2], [1, 2]] },
      ];
      for (const { leg, ends } of directions) {
        const legR = row + leg[0];
        const legC = col + leg[1];
        if (!inBounds(legR, legC)) continue;
        if (board[legR][legC] !== null) continue;
        for (const [dr, dc] of ends) {
          const nr = row + dr;
          const nc = col + dc;
          if (inBounds(nr, nc)) {
            results.push({ row: nr, col: nc });
          }
        }
      }
      break;
    }

    case 'chariot': {
      const rays = [[-1, 0], [1, 0], [0, -1], [0, 1]];
      for (const [dr, dc] of rays) {
        let nr = row + dr;
        let nc = col + dc;
        while (inBounds(nr, nc)) {
          results.push({ row: nr, col: nc });
          if (board[nr][nc] !== null) break;
          nr += dr;
          nc += dc;
        }
      }
      break;
    }

    case 'cannon': {
      const rays = [[-1, 0], [1, 0], [0, -1], [0, 1]];
      for (const [dr, dc] of rays) {
        let nr = row + dr;
        let nc = col + dc;
        let screenFound = false;
        while (inBounds(nr, nc)) {
          if (!screenFound) {
            if (board[nr][nc] === null) {
              results.push({ row: nr, col: nc });
            } else {
              screenFound = true;
            }
          } else {
            if (board[nr][nc] !== null) {
              results.push({ row: nr, col: nc });
              break;
            }
          }
          nr += dr;
          nc += dc;
        }
      }
      break;
    }

    case 'soldier': {
      if (color === 'red') {
        const crossedRiver = row <= 4;
        // Forward for red is decreasing row
        const forwardR = row - 1;
        if (inBounds(forwardR, col)) {
          results.push({ row: forwardR, col });
        }
        if (crossedRiver) {
          if (inBounds(row, col - 1)) results.push({ row, col: col - 1 });
          if (inBounds(row, col + 1)) results.push({ row, col: col + 1 });
        }
      } else {
        const crossedRiver = row >= 5;
        // Forward for black is increasing row
        const forwardR = row + 1;
        if (inBounds(forwardR, col)) {
          results.push({ row: forwardR, col });
        }
        if (crossedRiver) {
          if (inBounds(row, col - 1)) results.push({ row, col: col - 1 });
          if (inBounds(row, col + 1)) results.push({ row, col: col + 1 });
        }
      }
      break;
    }
  }

  return results;
}

export function isSquareAttacked(board: Board, target: Position, byColor: Color): boolean {
  const targetPiece = board[target.row][target.col];
  const targetOccupiedByFriendly = targetPiece !== null && targetPiece.color === byColor;

  for (let r = 0; r <= 9; r++) {
    for (let c = 0; c <= 8; c++) {
      const piece = board[r][c];
      if (!piece || piece.color !== byColor) continue;

      if (targetOccupiedByFriendly) {
        // Use raw geometric reach to check if this piece defends the target
        const reach = rawGeometricReach(board, { row: r, col: c });
        if (reach.some(p => positionsEqual(p, target))) {
          return true;
        }
      } else {
        // Use getPieceMoves for normal attack detection
        try {
          const moves = getPieceMoves(board, { row: r, col: c });
          if (moves.some(p => positionsEqual(p, target))) {
            return true;
          }
        } catch {
          // If getPieceMoves throws, fall back to raw geometric reach
          const reach = rawGeometricReach(board, { row: r, col: c });
          if (reach.some(p => positionsEqual(p, target))) {
            return true;
          }
        }
      }
    }
  }

  return false;
}