// bloom-deps:
import { GameState } from './types';
import { createBoardElement } from './createBoardElement';
import { createStatusElement } from './createStatusElement';

export function renderGame(
  state: GameState,
  root: HTMLElement,
  onClick: (row: number, col: number) => void
): void {
  try {
    root.innerHTML = '';

    const container = document.createElement('div');
    container.className = 'xiangqi-container';

    let boardElement: HTMLElement;
    try {
      boardElement = createBoardElement(state);
    } catch (err) {
      throw new Error(`renderGame: failed to create board element: ${err}`);
    }

    try {
      boardElement.addEventListener('click', (event: MouseEvent) => {
        try {
          const target = event.target as HTMLElement;
          const cell = target.closest('.xiangqi-cell') as HTMLElement | null;
          if (!cell) {
            return;
          }

          const rowAttr = cell.getAttribute('data-row');
          const colAttr = cell.getAttribute('data-col');

          if (rowAttr === null || colAttr === null) {
            return;
          }

          const row = parseInt(rowAttr, 10);
          const col = parseInt(colAttr, 10);

          if (isNaN(row) || isNaN(col)) {
            return;
          }

          try {
            onClick(row, col);
          } catch (err) {
            throw new Error(`renderGame: onClick callback threw: ${err}`);
          }
        } catch (err) {
          console.error('renderGame: error in click event handler:', err);
        }
      });
    } catch (err) {
      throw new Error(`renderGame: failed to attach click listener: ${err}`);
    }

    let statusElement: HTMLElement;
    try {
      statusElement = createStatusElement(state);
    } catch (err) {
      throw new Error(`renderGame: failed to create status element: ${err}`);
    }

    try {
      container.appendChild(boardElement);
      container.appendChild(statusElement);
    } catch (err) {
      throw new Error(`renderGame: failed to append elements to container: ${err}`);
    }

    try {
      root.appendChild(container);
    } catch (err) {
      throw new Error(`renderGame: failed to append container to root: ${err}`);
    }
  } catch (err) {
    console.error('renderGame: unhandled error during render:', err);
    throw err;
  }
}