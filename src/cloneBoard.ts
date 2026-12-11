// bloom-deps:
import { Board, Piece } from './types';

export function cloneBoard(board: Board): Board {
  try {
    return board.map((row) => {
      try {
        return row.map((cell) => {
          if (cell === null) {
            return null;
          }
          const piece: Piece = { type: cell.type, color: cell.color };
          return piece;
        });
      } catch (rowError) {
        throw new Error(`cloneBoard: error cloning row: ${rowError instanceof Error ? rowError.message : String(rowError)}`);
      }
    });
  } catch (error) {
    throw new Error(`cloneBoard: failed to clone board: ${error instanceof Error ? error.message : String(error)}`);
  }
}