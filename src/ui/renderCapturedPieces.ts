// bloom-deps:
import { Piece, Color, getPieceChar } from '../types';

export function renderCapturedPieces(capturedPieces: Piece[]): HTMLElement {
  const container = document.createElement('div');
  container.className = 'captured-area';

  const redDiv = document.createElement('div');
  redDiv.className = 'captured-red';

  const redH3 = document.createElement('h3');
  redH3.textContent = 'Red Captured';
  redDiv.appendChild(redH3);

  const blackDiv = document.createElement('div');
  blackDiv.className = 'captured-black';

  const blackH3 = document.createElement('h3');
  blackH3.textContent = 'Black Captured';
  blackDiv.appendChild(blackH3);

  for (const piece of capturedPieces) {
    if (piece.color === Color.RED) {
      const span = document.createElement('span');
      span.className = 'piece red-piece';
      span.textContent = getPieceChar(piece);
      redDiv.appendChild(span);
    } else if (piece.color === Color.BLACK) {
      const span = document.createElement('span');
      span.className = 'piece black-piece';
      span.textContent = getPieceChar(piece);
      blackDiv.appendChild(span);
    }
  }

  container.appendChild(redDiv);
  container.appendChild(blackDiv);

  return container;
}