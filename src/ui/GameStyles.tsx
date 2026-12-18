// bloom-deps: react@^18

import React from 'react';

export default function GameStyles(): JSX.Element {
  const css = `
    .game-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      font-family: sans-serif;
    }

    .game-board {
      display: grid;
    }

    .board-cell {
      border: 1px solid #999;
      min-width: 50px;
      min-height: 50px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      background-color: #f0d9b5;
    }

    .board-cell.selected {
      background-color: #aaf;
    }

    .board-cell.legal-move {
      background-color: #bfb;
    }

    .board-cell.in-check {
      background-color: #f88;
    }

    .piece {
      font-size: 1.5rem;
      font-weight: bold;
      user-select: none;
    }

    .piece-red {
      color: #c00;
    }

    .piece-black {
      color: #222;
    }

    .move-dot {
      width: 12px;
      height: 12px;
      background: #666;
      border-radius: 50%;
      display: inline-block;
    }

    .game-status {
      padding: 10px;
      text-align: center;
    }

    .game-over-message {
      font-size: 1.5rem;
      font-weight: bold;
      color: #c00;
    }

    .turn-indicator {
      font-size: 1.2rem;
    }

    .check-warning {
      color: #c00;
      font-weight: bold;
    }

    .new-game-button {
      padding: 8px 16px;
      font-size: 1rem;
      margin-top: 10px;
      cursor: pointer;
    }
  `;

  return <style>{css}</style>;
}