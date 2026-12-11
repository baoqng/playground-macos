// bloom-deps:
import { Board, Position, PieceType, Color } from '../types';

export function getAdvisorMoves(board: Board, pos: Position): Position[] {
  try {
    const { row, col } = pos;

    // Guard: check bounds
    if (row < 0 || row > 9 || col < 0 || col > 8) {
      return [];
    }

    // Guard: cell must not be null
    const piece = board[row][col];
    if (piece === null || piece === undefined) {
      return [];
    }

    // Guard: must be an Advisor
    if (piece.type !== PieceType.ADVISOR) {
      return [];
    }

    const color = piece.color;

    // Determine palace bounds based on color
    const palaceRowMin = color === Color.BLACK ? 0 : 7;
    const palaceRowMax = color === Color.BLACK ? 2 : 9;
    const palaceColMin = 3;
    const palaceColMax = 5;

    // Diagonal candidate moves
    const candidates: Position[] = [
      { row: row - 1, col: col - 1 },
      { row: row - 1, col: col + 1 },
      { row: row + 1, col: col - 1 },
      { row: row + 1, col: col + 1 },
    ];

    const result: Position[] = [];

    for (const target of candidates) {
      try {
        const { row: tr, col: tc } = target;

        // Check palace bounds
        if (tr < palaceRowMin || tr > palaceRowMax || tc < palaceColMin || tc > palaceColMax) {
          continue;
        }

        // Check board bounds (should be covered by palace bounds, but guard anyway)
        if (tr < 0 || tr > 9 || tc < 0 || tc > 8) {
          continue;
        }

        // Check target cell: empty or enemy
        const targetPiece = board[tr][tc];
        if (targetPiece === null || targetPiece === undefined) {
          // Empty cell — valid
          result.push(target);
        } else if (targetPiece.color !== color) {
          // Enemy piece — valid capture
          result.push(target);
        }
        // Friendly piece — skip
      } catch (innerError) {
        console.error('Error evaluating candidate move for Advisor:', innerError);
      }
    }

    return result;
  } catch (error) {
    console.error('Error in getAdvisorMoves:', error);
    return [];
  }
}