// bloom-deps:
import { Board, Color } from './types';
import { isInCheck } from './isInCheck';
import { getLegalMoves } from './getLegalMoves';

export function getGameStatus(
  board: Board,
  nextColor: Color
): { inCheck: boolean; gameOver: boolean; winner: Color | null; statusMessage: string } {
  let inCheck: boolean;
  try {
    inCheck = isInCheck(board, nextColor);
  } catch (err) {
    throw new Error(`getGameStatus: failed to compute isInCheck for ${nextColor}: ${err}`);
  }

  let legalMoves: ReturnType<typeof getLegalMoves>;
  try {
    legalMoves = getLegalMoves(board, nextColor);
  } catch (err) {
    throw new Error(`getGameStatus: failed to compute getLegalMoves for ${nextColor}: ${err}`);
  }

  const opponent: Color = nextColor === 'red' ? 'black' : 'red';
  const opponentLabel = opponent === 'red' ? 'Red' : 'Black';
  const nextColorLabel = nextColor === 'red' ? 'Red' : 'Black';

  if (legalMoves.length === 0 && inCheck) {
    return {
      inCheck: true,
      gameOver: true,
      winner: opponent,
      statusMessage: `Checkmate! ${opponentLabel} wins!`,
    };
  }

  if (legalMoves.length === 0 && !inCheck) {
    return {
      inCheck: false,
      gameOver: true,
      winner: opponent,
      statusMessage: `Stalemate! ${opponentLabel} wins!`,
    };
  }

  if (legalMoves.length > 0 && inCheck) {
    return {
      inCheck: true,
      gameOver: false,
      winner: null,
      statusMessage: `${nextColorLabel} is in check!`,
    };
  }

  return {
    inCheck: false,
    gameOver: false,
    winner: null,
    statusMessage: `${nextColorLabel}'s turn`,
  };
}