// bloom-deps:
import type { GameState, Position } from '../types';
import { renderPiece } from './renderPiece';

export function createBoardElement(
  gameState: GameState,
  onCellClick: (pos: Position) => void
): HTMLElement {
  const container = document.createElement('div');
  container.className = 'xiangqi-board';
  container.style.display = 'grid';
  container.style.gridTemplateColumns = 'repeat(9, 1fr)';
  container.style.gridTemplateRows = 'repeat(11, 1fr)';

  const { board, selectedPos, validMoves } = gameState;

  const isSelected = (row: number, col: number): boolean => {
    if (selectedPos === null || selectedPos === undefined) return false;
    return selectedPos.row === row && selectedPos.col === col;
  };

  const isValidMove = (row: number, col: number): boolean => {
    if (!validMoves || validMoves.length === 0) return false;
    return validMoves.some((move) => move.to.row === row && move.to.col === col);
  };

  const createCell = (row: number, col: number): HTMLDivElement => {
    const cell = document.createElement('div');
    cell.className = 'xiangqi-cell';
    cell.dataset.row = String(row);
    cell.dataset.col = String(col);

    if (isSelected(row, col)) {
      cell.classList.add('selected-cell');
    }

    if (isValidMove(row, col)) {
      cell.classList.add('valid-move-cell');
    }

    const piece = board[row] !== undefined ? board[row][col] : null;
    if (piece !== null && piece !== undefined) {
      const pieceSpan = document.createElement('span');
      pieceSpan.className = 'xiangqi-piece';
      pieceSpan.textContent = renderPiece(piece);
      if (piece.color === 'red') {
        pieceSpan.classList.add('red-piece');
      } else if (piece.color === 'black') {
        pieceSpan.classList.add('black-piece');
      }
      cell.appendChild(pieceSpan);
    }

    cell.onclick = () => onCellClick({ row, col });

    return cell;
  };

  for (let row = 0; row <= 9; row++) {
    if (row === 5) {
      // Insert river divider row after row 4 (before row 5)
      const riverDiv = document.createElement('div');
      riverDiv.className = 'river-row';
      riverDiv.style.gridColumn = '1 / 10';
      riverDiv.textContent = '楚河        漢界';
      container.appendChild(riverDiv);
    }

    for (let col = 0; col <= 8; col++) {
      const cell = createCell(row, col);
      container.appendChild(cell);
    }
  }

  return container;
}