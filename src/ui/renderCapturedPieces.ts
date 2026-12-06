// bloom-deps:
import { Piece } from '../types';
import { getPieceSymbol } from './pieceSymbol';

export function renderCapturedPieces(container: HTMLElement, capturedPieces: Piece[]): void {
  if (!(container instanceof Element)) {
    throw new TypeError('container must be a valid DOM Element');
  }

  if (!Array.isArray(capturedPieces)) {
    throw new TypeError('capturedPieces must be a valid array of Piece objects');
  }

  const whitePieces: Piece[] = [];
  const blackPieces: Piece[] = [];

  for (const piece of capturedPieces) {
    if (piece.color === 'white') {
      whitePieces.push(piece);
    } else {
      blackPieces.push(piece);
    }
  }

  const whiteSymbols = whitePieces.map((piece) => getPieceSymbol(piece));
  const blackSymbols = blackPieces.map((piece) => getPieceSymbol(piece));

  const whiteSection = document.createElement('div');
  whiteSection.className = 'captured-pieces-section captured-pieces-white';

  const whiteLabel = document.createElement('span');
  whiteLabel.className = 'captured-pieces-label';
  whiteLabel.textContent = 'White: ';
  whiteSection.appendChild(whiteLabel);

  const whiteGroup = document.createElement('span');
  whiteGroup.className = 'captured-pieces-group';
  whiteGroup.textContent = whiteSymbols.join('');
  whiteSection.appendChild(whiteGroup);

  const blackSection = document.createElement('div');
  blackSection.className = 'captured-pieces-section captured-pieces-black';

  const blackLabel = document.createElement('span');
  blackLabel.className = 'captured-pieces-label';
  blackLabel.textContent = 'Black: ';
  blackSection.appendChild(blackLabel);

  const blackGroup = document.createElement('span');
  blackGroup.className = 'captured-pieces-group';
  blackGroup.textContent = blackSymbols.join('');
  blackSection.appendChild(blackGroup);

  container.innerHTML = '';
  container.appendChild(whiteSection);
  container.appendChild(blackSection);
}