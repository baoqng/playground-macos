// bloom-deps:
import { setupStyles } from './setupStyles';
import { GameController } from '../game/GameController';
import { createBoardElement } from './createBoardElement';
import { createStatusElement } from './createStatusElement';
import type { Position } from '../types';

export function main(): void {
  try {
    setupStyles();
  } catch (err) {
    console.error('[main] setupStyles failed:', err);
  }

  let game: GameController;
  try {
    game = new GameController();
  } catch (err) {
    console.error('[main] GameController initialization failed:', err);
    return;
  }

  const root: HTMLElement =
    document.getElementById('xiangqi-root') ??
    document.getElementById('app') ??
    document.body;

  function handleCellClick(pos: Position): void {
    try {
      let state;
      try {
        state = game.getGameState();
      } catch (err) {
        console.error('[handleCellClick] getGameState failed:', err);
        return;
      }

      if (state.status !== 'playing') {
        return;
      }

      if (state.selectedPos !== null) {
        const isValidMove = state.validMoves.some(
          (move) => move.to.row === pos.row && move.to.col === pos.col
        );

        if (isValidMove) {
          try {
            game.makeMove({ from: state.selectedPos, to: pos });
          } catch (err) {
            console.error('[handleCellClick] makeMove failed:', err);
          }
          render();
          return;
        }

        const pieceAtPos = state.board[pos.row] != null ? state.board[pos.row][pos.col] : null;
        if (pieceAtPos != null && pieceAtPos.color === state.activeColor) {
          try {
            game.selectPiece(pos);
          } catch (err) {
            console.error('[handleCellClick] selectPiece failed:', err);
          }
          render();
          return;
        }

        try {
          game.selectPiece(pos);
        } catch (err) {
          console.error('[handleCellClick] selectPiece failed:', err);
        }
        render();
        return;
      }

      try {
        game.selectPiece(pos);
      } catch (err) {
        console.error('[handleCellClick] selectPiece failed:', err);
      }
      render();
    } catch (err) {
      console.error('[handleCellClick] unexpected error:', err);
    }
  }

  function render(): void {
    try {
      root.innerHTML = '';

      let state;
      try {
        state = game.getGameState();
      } catch (err) {
        console.error('[render] getGameState failed:', err);
        return;
      }

      let captured;
      try {
        captured = game.getCapturedPieces();
      } catch (err) {
        console.error('[render] getCapturedPieces failed:', err);
        captured = { red: [], black: [] };
      }

      let boardEl: HTMLElement;
      try {
        boardEl = createBoardElement(state, handleCellClick);
      } catch (err) {
        console.error('[render] createBoardElement failed:', err);
        boardEl = document.createElement('div');
      }

      let statusEl: HTMLElement;
      try {
        statusEl = createStatusElement(state, captured);
      } catch (err) {
        console.error('[render] createStatusElement failed:', err);
        statusEl = document.createElement('div');
      }

      const resetBtn = document.createElement('button');
      resetBtn.className = 'xiangqi-reset-btn';
      resetBtn.textContent = '重新開始';
      resetBtn.onclick = () => {
        try {
          game.initGame();
        } catch (err) {
          console.error('[resetBtn] initGame failed:', err);
        }
        render();
      };

      root.appendChild(boardEl);
      root.appendChild(statusEl);
      root.appendChild(resetBtn);
    } catch (err) {
      console.error('[render] unexpected error:', err);
    }
  }

  render();
}

main();