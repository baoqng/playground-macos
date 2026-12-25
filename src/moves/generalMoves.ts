// bloom-deps:
import { Board, Position } from '../types';

export function getGeneralMoves(board: Board, pos: Position): Position[] {
  // Validate pos bounds
  if (pos.row < 0 || pos.row > 9 || pos.col < 0 || pos.col > 8) {
    return [];
  }

  const piece = board[pos.row][pos.col];

  // Must be a general
  if (!piece || piece.type !== 'general') {
    return [];
  }

  const color = piece.color;

  // Palace bounds
  const palaceRowMin = color === 'red' ? 0 : 7;
  const palaceRowMax = color === 'red' ? 2 : 9;
  const palaceColMin = 3;
  const palaceColMax = 5;

  const directions = [
    { dr: -1, dc: 0 },
    { dr: 1, dc: 0 },
    { dr: 0, dc: -1 },
    { dr: 0, dc: 1 },
  ];

  const result: Position[] = [];

  for (const { dr, dc } of directions) {
    const newRow = pos.row + dr;
    const newCol = pos.col + dc;

    // Check board bounds
    if (newRow < 0 || newRow > 9 || newCol < 0 || newCol > 8) {
      continue;
    }

    // Check palace bounds
    if (
      newRow < palaceRowMin ||
      newRow > palaceRowMax ||
      newCol < palaceColMin ||
      newCol > palaceColMax
    ) {
      continue;
    }

    // Check destination: empty or opponent
    const destPiece = board[newRow][newCol];
    if (destPiece !== null && destPiece.color === color) {
      continue;
    }

    // If capturing the opposing general, skip flying general check
    if (destPiece !== null && destPiece.type === 'general' && destPiece.color !== color) {
      result.push({ row: newRow, col: newCol });
      continue;
    }

    // Clone the board and apply the hypothetical move
    const clonedBoard: Board = board.map(row => row.slice());
    clonedBoard[pos.row][pos.col] = null;
    clonedBoard[newRow][newCol] = piece;

    // Find the opposing general on the cloned board (row-major order)
    const opposingColor = color === 'red' ? 'black' : 'red';
    let opposingPos: Position | null = null;
    outer: for (let r = 0; r <= 9; r++) {
      for (let c = 0; c <= 8; c++) {
        const cell = clonedBoard[r][c];
        if (cell !== null && cell.type === 'general' && cell.color === opposingColor) {
          opposingPos = { row: r, col: c };
          break outer;
        }
      }
    }

    // If no opposing general found, no flying general violation
    if (opposingPos === null) {
      result.push({ row: newRow, col: newCol });
      continue;
    }

    // Check flying general: same column?
    if (newCol !== opposingPos.col) {
      // Not in the same column, no flying general
      result.push({ row: newRow, col: newCol });
      continue;
    }

    // Same column — check for intervening pieces
    const sharedCol = newCol;
    const minRow = Math.min(newRow, opposingPos.row);
    const maxRow = Math.max(newRow, opposingPos.row);

    let hasIntervening = false;
    for (let r = minRow + 1; r < maxRow; r++) {
      if (clonedBoard[r][sharedCol] !== null) {
        hasIntervening = true;
        break;
      }
    }

    if (!hasIntervening) {
      // Flying general violation — invalid move
      continue;
    }

    result.push({ row: newRow, col: newCol });
  }

  return result;
}