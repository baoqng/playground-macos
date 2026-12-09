// bloom-deps:
import { PieceColor } from '../types';

export function getOpponentColor(color: PieceColor): PieceColor {
  return color === 'white' ? 'black' : 'white';
}