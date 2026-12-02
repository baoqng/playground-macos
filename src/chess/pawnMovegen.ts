// bloom-deps:
import { BoardState, Position, Color, Move, PieceType, MoveFlag } from './types';
import { getPieceAt, isSquareAttackedBy } from './boardUtils';

function isValidSquare(row: number, col: number): boolean {
  return row >= 0 && row < 8 && col >= 0 && col < 8;
}

const PROMOTION_PIECES: PieceType[] = [
  PieceType.Queen,
  PieceType.Rook,
  PieceType.Bishop,
  PieceType.Knight,
];

export function generatePawnMoves(
  board: BoardState,
  pos: Position,
  color: Color,
  enPassantSquare: Position | null
): Move[] {
  const moves: Move[] = [];

  const { row, col } = pos;

  // Black occupies rows 0-1, White occupies rows 6-7
  // White pawns move in the direction of decreasing row (toward row 0)
  // Black pawns move in the direction of increasing row (toward row 7)
  const direction = color === Color.White ? -1 : 1;
  const startingRank = color === Color.White ? 6 : 1;
  const promotionRank = color === Color.White ? 0 : 7;

  // Helper: create moves for a target square, expanding promotions if needed
  function addMove(
    from: Position,
    to: Position,
    flag: MoveFlag,
    captured?: ReturnType<typeof getPieceAt>
  ): void {
    if (to.row === promotionRank) {
      // Generate one move per promotion piece type
      for (const promoType of PROMOTION_PIECES) {
        moves.push({
          from: { ...from },
          to: { ...to },
          flag: MoveFlag.Promotion,
          promotion: promoType,
          captured: captured ?? null,
        });
      }
    } else {
      const move: Move = {
        from: { ...from },
        to: { ...to },
        flag,
        captured: captured ?? null,
      };
      moves.push(move);
    }
  }

  // Single step forward
  const oneStep: Position = { row: row + direction, col };
  if (isValidSquare(oneStep.row, oneStep.col)) {
    const pieceAtOneStep = getPieceAt(board, oneStep);
    if (pieceAtOneStep === null) {
      addMove(pos, oneStep, MoveFlag.None);

      // Double step from starting rank
      if (row === startingRank) {
        const twoStep: Position = { row: row + 2 * direction, col };
        if (isValidSquare(twoStep.row, twoStep.col)) {
          const pieceAtTwoStep = getPieceAt(board, twoStep);
          if (pieceAtTwoStep === null) {
            addMove(pos, twoStep, MoveFlag.DoublePawnPush);
          }
        }
      }
    }
  }

  // Diagonal captures
  const captureCols = [col - 1, col + 1];
  for (const captureCol of captureCols) {
    const captureRow = row + direction;
    if (!isValidSquare(captureRow, captureCol)) {
      continue;
    }

    const capturePos: Position = { row: captureRow, col: captureCol };
    const targetPiece = getPieceAt(board, capturePos);

    if (targetPiece !== null && targetPiece.color !== color) {
      // Normal diagonal capture
      addMove(pos, capturePos, MoveFlag.None, targetPiece);
    } else if (
      enPassantSquare !== null &&
      captureRow === enPassantSquare.row &&
      captureCol === enPassantSquare.col
    ) {
      // En passant capture
      // The captured pawn is on the same row as our pawn, one column over
      const capturedPawnPos: Position = { row, col: captureCol };
      const capturedPawn = getPieceAt(board, capturedPawnPos);
      moves.push({
        from: { ...pos },
        to: { ...capturePos },
        flag: MoveFlag.EnPassant,
        captured: capturedPawn,
      });
    }
  }

  return moves;
}