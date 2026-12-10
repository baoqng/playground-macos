// bloom-deps: react@^18

import React from 'react';

export function ChessStyles(): JSX.Element {
  const css = `
    .chess-board {
      display: grid;
      grid-template-columns: repeat(8, 1fr);
      width: 480px;
      height: 480px;
      border: 2px solid #333;
    }

    .square {
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      position: relative;
    }

    .light-square {
      background-color: #f0d9b5;
    }

    .dark-square {
      background-color: #b58863;
    }

    .selected {
      background-color: #ffff00 !important;
    }

    .legal-move {
      position: relative;
    }

    .legal-move::after {
      content: '';
      position: absolute;
      width: 30%;
      height: 30%;
      border-radius: 50%;
      background-color: rgba(0, 0, 0, 0.3);
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
    }

    .in-check {
      background-color: #ff6b6b !important;
    }

    .piece {
      font-size: 2.5rem;
      user-select: none;
      line-height: 1;
    }

    .captured-area {
      display: flex;
      flex-wrap: wrap;
      min-height: 40px;
      padding: 8px;
      gap: 4px;
    }

    .status-bar {
      padding: 12px;
      font-size: 1.2rem;
      text-align: center;
      font-weight: bold;
    }
  `;

  return <style>{css}</style>;
}