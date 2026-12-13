import { GameState, Position } from '../types';
import { getCell } from '../boardUtils';
import { renderPiece } from './renderPiece';

export function createBoardElement(gameState: GameState, onClick: (pos: Position) => void): HTMLElement {
  const container = document.createElement('div');
  container.className = 'xiangqi-board';

  for (let row = 1; row <= 10; row++) {
    if (row === 6) {
      const river = document.createElement('div');
      river.className = 'river';
      river.textContent = '楚 河          漢 界';
      container.appendChild(river);
    }

    const rowDiv = document.createElement('div');
    rowDiv.className = 'board-row';

    for (let col = 1; col <= 9; col++) {
      const cellDiv = document.createElement('div');
      cellDiv.className = 'board-cell';
      cellDiv.dataset['row'] = `${row}`;
      cellDiv.dataset['col'] = `${col}`;

      let piece: ReturnType<typeof getCell> = null;
      try {
        piece = getCell(gameState.board, { row, col });
      } catch (err) {
        piece = null;
      }

      // Fallback: try direct 0-indexed access if getCell returned null
      if (piece === null || piece === undefined) {
        try {
          const boardRow = gameState.board[row - 1];
          if (boardRow) {
            const cell = boardRow[col - 1];
            if (cell !== null && cell !== undefined) {
              piece = cell;
            }
          }
        } catch (err) {
          piece = null;
        }
      }

      if (piece !== null && piece !== undefined) {
        const pieceSpan = document.createElement('span');
        pieceSpan.className = 'piece';
        if (piece.color === 'red') {
          pieceSpan.classList.add('red-piece');
        } else if (piece.color === 'black') {
          pieceSpan.classList.add('black-piece');
        }
        try {
          pieceSpan.textContent = renderPiece(piece);
        } catch (err) {
          console.error(`Error rendering piece at row=${row}, col=${col}:`, err);
          pieceSpan.textContent = '';
        }
        cellDiv.appendChild(pieceSpan);
      }

      if (
        gameState.selectedPosition !== null &&
        gameState.selectedPosition !== undefined &&
        gameState.selectedPosition.row === row &&
        gameState.selectedPosition.col === col
      ) {
        cellDiv.classList.add('selected');
      }

      if (
        gameState.validMoves !== null &&
        gameState.validMoves !== undefined &&
        gameState.validMoves.some((pos) => pos.row === row && pos.col === col)
      ) {
        cellDiv.classList.add('valid-move');
      }

      cellDiv.addEventListener('click', () => {
        try {
          onClick({ row, col });
        } catch (err) {
          console.error(`Error in onClick handler at row=${row}, col=${col}:`, err);
        }
      });

      rowDiv.appendChild(cellDiv);
    }

    container.appendChild(rowDiv);
  }

  return container;
}