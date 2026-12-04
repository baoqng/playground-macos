// bloom-deps:
import { GameController, GameStatus, Color, PieceType } from './gameController';
import type { Move, GameState, Position } from './gameController';

const PIECE_SYMBOLS: Record<string, Record<string, string>> = {
  [Color.White]: {
    [PieceType.King]: '♔',
    [PieceType.Queen]: '♕',
    [PieceType.Rook]: '♖',
    [PieceType.Bishop]: '♗',
    [PieceType.Knight]: '♘',
    [PieceType.Pawn]: '♙',
  },
  [Color.Black]: {
    [PieceType.King]: '♚',
    [PieceType.Queen]: '♛',
    [PieceType.Rook]: '♜',
    [PieceType.Bishop]: '♝',
    [PieceType.Knight]: '♞',
    [PieceType.Pawn]: '♟',
  },
};

export function initUI(container: HTMLElement): void {
  if (!(container instanceof HTMLElement)) {
    throw new TypeError('container must be an HTMLElement');
  }

  const controller = new GameController();

  container.innerHTML = '';
  container.style.display = 'flex';
  container.style.flexDirection = 'column';
  container.style.alignItems = 'center';
  container.style.fontFamily = 'sans-serif';
  container.style.userSelect = 'none';

  // Status bar
  const statusBar = document.createElement('div');
  statusBar.id = 'chess-status-bar';
  statusBar.style.marginBottom = '8px';
  statusBar.style.fontSize = '20px';
  statusBar.style.fontWeight = 'bold';
  statusBar.style.minHeight = '28px';
  container.appendChild(statusBar);

  // Turn indicator
  const turnIndicator = document.createElement('div');
  turnIndicator.id = 'chess-turn-indicator';
  turnIndicator.style.marginBottom = '8px';
  turnIndicator.style.fontSize = '16px';
  container.appendChild(turnIndicator);

  // Board container
  const boardEl = document.createElement('div');
  boardEl.id = 'chess-board';
  boardEl.className = 'board';
  boardEl.style.display = 'grid';
  boardEl.style.gridTemplateColumns = 'repeat(8, 64px)';
  boardEl.style.gridTemplateRows = 'repeat(8, 64px)';
  boardEl.style.border = '2px solid #333';
  container.appendChild(boardEl);

  // New game button
  const newGameBtn = document.createElement('button');
  newGameBtn.id = 'chess-new-game-btn';
  newGameBtn.textContent = 'New Game';
  newGameBtn.style.marginTop = '16px';
  newGameBtn.style.padding = '8px 24px';
  newGameBtn.style.fontSize = '16px';
  newGameBtn.style.cursor = 'pointer';
  newGameBtn.style.borderRadius = '4px';
  newGameBtn.style.border = '1px solid #555';
  newGameBtn.style.background = '#eee';
  container.appendChild(newGameBtn);

  newGameBtn.addEventListener('click', () => {
    try {
      if (typeof controller.resetGame === 'function') {
        controller.resetGame();
      }
      render();
    } catch (err) {
      console.error('Error resetting game:', err);
      throw err;
    }
  });

  function getHighlightedPositions(): Set<string> {
    const set = new Set<string>();
    try {
      if (typeof controller.getHighlightedMoves !== 'function') {
        return set;
      }
      const moves = controller.getHighlightedMoves();
      if (!Array.isArray(moves)) {
        return set;
      }
      for (const move of moves) {
        if (move && move.to != null) {
          set.add(`${move.to.row},${move.to.col}`);
        }
      }
    } catch (err) {
      console.error('Error getting highlighted moves:', err);
      throw err;
    }
    return set;
  }

  function handleSquareClick(row: number, col: number): void {
    try {
      if (typeof controller.getState !== 'function') {
        return;
      }
      const state: GameState = controller.getState();
      if (
        state.status === GameStatus.Checkmate ||
        state.status === GameStatus.Stalemate
      ) {
        return;
      }
      if (typeof controller.selectSquare !== 'function') {
        return;
      }
      controller.selectSquare(row, col);
      render();
    } catch (err) {
      console.error('Error handling square click:', err);
      throw err;
    }
  }

  function render(): void {
    try {
      if (typeof controller.getState !== 'function') {
        return;
      }
      const state: GameState = controller.getState();
      const highlightedPositions = getHighlightedPositions();

      // Update status bar
      if (state.status === GameStatus.Checkmate) {
        const winner = state.turn === Color.White ? 'Black' : 'White';
        statusBar.textContent = `Checkmate! ${winner} wins!`;
        statusBar.style.color = '#c00';
      } else if (state.status === GameStatus.Stalemate) {
        statusBar.textContent = 'Stalemate! Draw.';
        statusBar.style.color = '#555';
      } else if (state.status === GameStatus.Check) {
        statusBar.textContent = `${state.turn} is in Check!`;
        statusBar.style.color = '#d80';
      } else {
        statusBar.textContent = '';
        statusBar.style.color = '#000';
      }

      // Update turn indicator
      if (
        state.status === GameStatus.Checkmate ||
        state.status === GameStatus.Stalemate
      ) {
        turnIndicator.textContent = '';
      } else {
        turnIndicator.textContent = `Turn: ${state.turn}`;
        turnIndicator.style.color =
          state.turn === Color.White ? '#444' : '#000';
      }

      // Render board squares
      boardEl.innerHTML = '';

      for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
          const square = document.createElement('div');
          square.setAttribute('data-row', String(row));
          square.setAttribute('data-col', String(col));

          const isLight = (row + col) % 2 === 0;
          const posKey = `${row},${col}`;
          const isHighlighted = highlightedPositions.has(posKey);

          square.style.width = '64px';
          square.style.height = '64px';
          square.style.display = 'flex';
          square.style.alignItems = 'center';
          square.style.justifyContent = 'center';
          square.style.fontSize = '42px';
          square.style.cursor = 'pointer';
          square.style.position = 'relative';
          square.style.boxSizing = 'border-box';

          if (isHighlighted) {
            square.style.backgroundColor = '#6abf69';
            square.className = 'highlight';
          } else if (isLight) {
            square.style.backgroundColor = '#f0d9b5';
          } else {
            square.style.backgroundColor = '#b58863';
          }

          const piece =
            Array.isArray(state.board) &&
            Array.isArray(state.board[row])
              ? state.board[row][col]
              : null;

          if (piece != null) {
            const colorSymbols =
              typeof piece.color === 'string' &&
              PIECE_SYMBOLS[piece.color]
                ? PIECE_SYMBOLS[piece.color]
                : null;

            if (colorSymbols != null && typeof piece.type === 'string') {
              const symbol = colorSymbols[piece.type];
              if (typeof symbol === 'string') {
                square.textContent = symbol;
              }
            }
          }

          // Capture row/col in closure
          const capturedRow = row;
          const capturedCol = col;
          square.addEventListener('click', () => {
            handleSquareClick(capturedRow, capturedCol);
          });

          boardEl.appendChild(square);
        }
      }
    } catch (err) {
      console.error('Error rendering UI:', err);
      throw err;
    }
  }

  render();
}