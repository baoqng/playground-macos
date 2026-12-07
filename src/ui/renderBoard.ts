// bloom-deps:
import { GameState, Position } from '../types';
import { getPieceUnicode } from './getPieceUnicode';

export function renderBoard(
  container: HTMLElement,
  gameState: GameState,
  selectedPosition: Position | null,
  onSquareClick: (row: number, col: number) => void
): void {
  if (!(container instanceof Element)) {
    throw new TypeError('container must be a valid DOM Element');
  }

  if (gameState === null || gameState === undefined) {
    throw new TypeError('gameState must not be null or undefined');
  }

  if (
    !Array.isArray(gameState.board) ||
    gameState.board.length !== 8 ||
    !gameState.board.every((row) => Array.isArray(row) && row.length === 8)
  ) {
    throw new TypeError('gameState.board must be an 8x8 2D array');
  }

  if (typeof onSquareClick !== 'function') {
    throw new TypeError('onSquareClick must be a function');
  }

  if (selectedPosition !== null && selectedPosition !== undefined) {
    if (
      selectedPosition.row < 0 ||
      selectedPosition.row > 7 ||
      selectedPosition.col < 0 ||
      selectedPosition.col > 7
    ) {
      throw new RangeError('selectedPosition row and col must be within [0, 7]');
    }
  }

  container.innerHTML = '';

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const square = document.createElement('div');

      const isLight = (row + col) % 2 === 0;

      const isSelected =
        selectedPosition !== null &&
        selectedPosition !== undefined &&
        selectedPosition.row === row &&
        selectedPosition.col === col;

      square.style.width = '12.5%';
      square.style.height = '12.5%';
      square.style.display = 'flex';
      square.style.alignItems = 'center';
      square.style.justifyContent = 'center';
      square.style.cursor = 'pointer';
      square.style.fontSize = '2rem';
      square.style.userSelect = 'none';
      square.style.boxSizing = 'border-box';

      if (isSelected) {
        square.style.backgroundColor = '#f6f669';
        square.setAttribute('data-selected', 'true');
      } else if (isLight) {
        square.style.backgroundColor = '#f0d9b5';
      } else {
        square.style.backgroundColor = '#b58863';
      }

      square.setAttribute('data-row', String(row));
      square.setAttribute('data-col', String(col));

      const piece = gameState.board[row][col];
      if (piece !== null && piece !== undefined) {
        square.textContent = getPieceUnicode(piece);
      }

      square.addEventListener('click', () => {
        onSquareClick(row, col);
      });

      container.appendChild(square);
    }
  }
}