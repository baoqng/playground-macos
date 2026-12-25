// bloom-deps: react@^18

import React from 'react';

const CSS = `
  .xiangqi-board {
    position: relative;
    background-color: #f0d9b5;
    width: 480px;
    height: 530px;
    border: 3px solid #8b6914;
    box-sizing: border-box;
    user-select: none;
  }

  .xiangqi-board .board-grid {
    position: absolute;
    top: 25px;
    left: 25px;
    width: 430px;
    height: 480px;
    pointer-events: none;
  }

  .xiangqi-cell {
    position: absolute;
    width: 50px;
    height: 50px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    box-sizing: border-box;
    transform: translate(-50%, -50%);
  }

  .xiangqi-cell.selected {
    background-color: rgba(255, 255, 0, 0.5);
    border-radius: 50%;
  }

  .xiangqi-cell.legal-move {
    position: relative;
    background: rgba(0, 128, 0, 0.4);
    border-radius: 50%;
  }

  .xiangqi-cell.legal-move::after {
    content: '';
    position: absolute;
    width: 16px;
    height: 16px;
    background: rgba(0, 128, 0, 0.7);
    border-radius: 50%;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
  }

  .xiangqi-cell.last-move {
    background-color: rgba(0, 100, 255, 0.2);
    border-radius: 50%;
  }

  .piece {
    border-radius: 50%;
    width: 44px;
    height: 44px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 22px;
    background: white;
    border: 2px solid;
    cursor: pointer;
    font-weight: bold;
    box-shadow: 1px 2px 4px rgba(0, 0, 0, 0.4);
    transition: box-shadow 0.1s ease;
    z-index: 1;
    position: relative;
    flex-shrink: 0;
  }

  .piece:hover {
    box-shadow: 2px 3px 6px rgba(0, 0, 0, 0.5);
  }

  .piece-red {
    color: #cc0000;
    border-color: #cc0000;
  }

  .piece-black {
    color: #000000;
    border-color: #000000;
  }

  .xiangqi-cell.selected .piece {
    box-shadow: 0 0 0 3px rgba(255, 220, 0, 0.9), 2px 3px 6px rgba(0, 0, 0, 0.5);
  }

  .xiangqi-container {
    display: flex;
    flex-direction: row;
    align-items: flex-start;
    gap: 20px;
    padding: 20px;
    font-family: 'Arial', sans-serif;
  }

  .xiangqi-sidebar {
    display: flex;
    flex-direction: column;
    gap: 16px;
    min-width: 200px;
  }

  .game-status {
    background: #fff8e1;
    border: 2px solid #8b6914;
    border-radius: 8px;
    padding: 12px 16px;
    min-width: 180px;
  }

  .game-status h3 {
    margin: 0 0 8px 0;
    font-size: 16px;
    color: #5c4000;
    font-weight: bold;
    border-bottom: 1px solid #c9a84c;
    padding-bottom: 6px;
  }

  .game-status .status-text {
    font-size: 15px;
    font-weight: bold;
    color: #333;
    margin: 4px 0;
  }

  .game-status .status-text.red-turn {
    color: #cc0000;
  }

  .game-status .status-text.black-turn {
    color: #000000;
  }

  .game-status .status-text.check-warning {
    color: #e65100;
    animation: pulse 0.8s infinite alternate;
  }

  .game-status .status-text.game-over {
    color: #1a237e;
    font-size: 16px;
  }

  @keyframes pulse {
    from { opacity: 1; }
    to { opacity: 0.5; }
  }

  .game-status .active-player-indicator {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 6px;
  }

  .game-status .player-dot {
    width: 14px;
    height: 14px;
    border-radius: 50%;
    border: 2px solid;
  }

  .game-status .player-dot.red {
    background: #ffcccc;
    border-color: #cc0000;
  }

  .game-status .player-dot.black {
    background: #333;
    border-color: #000;
  }

  .move-history {
    background: #fff8e1;
    border: 2px solid #8b6914;
    border-radius: 8px;
    padding: 12px 16px;
    min-width: 180px;
    max-height: 400px;
    display: flex;
    flex-direction: column;
  }

  .move-history h3 {
    margin: 0 0 8px 0;
    font-size: 16px;
    color: #5c4000;
    font-weight: bold;
    border-bottom: 1px solid #c9a84c;
    padding-bottom: 6px;
    flex-shrink: 0;
  }

  .move-history .no-moves {
    color: #888;
    font-size: 13px;
    font-style: italic;
  }

  .move-history ol {
    margin: 0;
    padding: 0 0 0 20px;
    overflow-y: auto;
    flex: 1;
  }

  .move-history li {
    font-size: 13px;
    color: #333;
    padding: 2px 0;
    line-height: 1.5;
  }

  .move-history li:nth-child(odd) {
    color: #cc0000;
  }

  .move-history li:nth-child(even) {
    color: #000;
  }

  .xiangqi-controls {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .xiangqi-controls button {
    background: #8b6914;
    color: white;
    border: none;
    border-radius: 6px;
    padding: 8px 16px;
    font-size: 14px;
    cursor: pointer;
    font-weight: bold;
    transition: background 0.2s ease;
  }

  .xiangqi-controls button:hover {
    background: #a07820;
  }

  .xiangqi-controls button:active {
    background: #6b4e10;
  }

  .river-label {
    position: absolute;
    width: 100%;
    text-align: center;
    font-size: 13px;
    color: #8b6914;
    pointer-events: none;
    top: 50%;
    transform: translateY(-50%);
    letter-spacing: 2px;
  }

  .board-line-horizontal,
  .board-line-vertical {
    position: absolute;
    background: #8b6914;
    pointer-events: none;
  }

  .board-line-horizontal {
    height: 1px;
    left: 0;
    right: 0;
  }

  .board-line-vertical {
    width: 1px;
    top: 0;
    bottom: 0;
  }
`;

export function injectStyles(): void {
  if (typeof document === 'undefined') return;
  if (document.getElementById('xiangqi-styles')) return;
  const style = document.createElement('style');
  style.id = 'xiangqi-styles';
  style.textContent = CSS;
  document.head.appendChild(style);
}

export function BoardStyles(): JSX.Element {
  return (
    <style id="xiangqi-styles" dangerouslySetInnerHTML={{ __html: CSS }} />
  );
}