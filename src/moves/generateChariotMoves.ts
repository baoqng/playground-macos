import { Board, Position, Move, PieceType } from '../types';

export function generateChariotMoves(board: Board, pos: Position): Move[] {
  const moves: Move[] = [];

  // Validate bounds
  if (
    pos.row < 0 || pos.row > 9 ||
    pos.col < 0 || pos.col > 8
  ) {
    return moves;
  }

  const chariot = board[pos.row][pos.col];
  if (!chariot) {
    return moves;
  }

  // Only generate moves if the piece is actually a Chariot
  if (chariot.type !== PieceType.CHARIOT) {
    return moves;
  }

  const directions: Array<{ dRow: number; dCol: number; maxN: number }> = [
    { dRow: -1, dCol: 0, maxN: pos.row },           // Up
    { dRow: 1,  dCol: 0, maxN: 9 - pos.row },        // Down
    { dRow: 0,  dCol: -1, maxN: pos.col },            // Left
    { dRow: 0,  dCol: 1,  maxN: 8 - pos.col },        // Right
  ];

  for (const { dRow, dCol, maxN } of directions) {
    for (let n = 1; n <= maxN; n++) {
      const targetRow = pos.row + dRow * n;
      const targetCol = pos.col + dCol * n;
      const cell = board[targetRow][targetCol];

      if (cell === null) {
        moves.push({
          from: pos,
          to: { row: targetRow, col: targetCol },
          captured: null,
        });
      } else {
        // Occupied cell
        if (cell.color !== chariot.color) {
          // Enemy piece: capture and stop
          moves.push({
            from: pos,
            to: { row: targetRow, col: targetCol },
            captured: cell,
          });
        }
        // Friendly or enemy: stop sliding
        break;
      }
    }
  }

  return moves;
}