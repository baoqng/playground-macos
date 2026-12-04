// bloom-deps:
import { GameManager } from './gameManager';
import { renderApp } from './ui';

const style = document.createElement('style');
style.textContent = `
  *, *::before, *::after {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  body {
    font-family: Arial, sans-serif;
    background-color: #1a1a2e;
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 100vh;
    color: #eee;
  }

  #app {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
  }

  h1 {
    font-size: 2rem;
    color: #e0d7c6;
    letter-spacing: 2px;
    text-shadow: 0 2px 8px rgba(0,0,0,0.5);
  }

  .game-container {
    display: flex;
    flex-direction: row;
    gap: 24px;
    align-items: flex-start;
  }

  .board-wrapper {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
  }

  .board-coords-row {
    display: flex;
    flex-direction: row;
    align-items: center;
  }

  .coord-label {
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.75rem;
    color: #a89f8c;
    font-weight: bold;
    user-select: none;
  }

  .board-row-wrapper {
    display: flex;
    flex-direction: row;
    align-items: center;
  }

  .chess-board {
    display: grid;
    grid-template-columns: repeat(8, 72px);
    grid-template-rows: repeat(8, 72px);
    border: 3px solid #5a3e2b;
    box-shadow: 0 8px 32px rgba(0,0,0,0.6), 0 0 0 6px #3d2b1f;
  }

  .chess-square {
    width: 72px;
    height: 72px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    position: relative;
    transition: background-color 0.1s;
  }

  .chess-square.light {
    background-color: #f0d9b5;
  }

  .chess-square.dark {
    background-color: #b58863;
  }

  .chess-square.selected {
    background-color: #7fc97f !important;
  }

  .chess-square.legal-move {
    cursor: pointer;
  }

  .chess-square.legal-move::after {
    content: '';
    position: absolute;
    width: 28px;
    height: 28px;
    border-radius: 50%;
    background-color: rgba(0, 0, 0, 0.18);
    pointer-events: none;
    z-index: 1;
  }

  .chess-square.legal-capture::after {
    content: '';
    position: absolute;
    width: 68px;
    height: 68px;
    border-radius: 50%;
    background-color: transparent;
    border: 6px solid rgba(0,0,0,0.18);
    pointer-events: none;
    z-index: 1;
  }

  .chess-square.in-check {
    background-color: #e74c3c !important;
  }

  .chess-square.last-move-from {
    background-color: #cdd16f !important;
  }

  .chess-square.last-move-to {
    background-color: #aaa23a !important;
  }

  .chess-piece {
    font-size: 48px;
    line-height: 1;
    user-select: none;
    cursor: pointer;
    z-index: 2;
    position: relative;
    text-shadow: 0 2px 4px rgba(0,0,0,0.4);
    transition: transform 0.1s;
  }

  .chess-piece:hover {
    transform: scale(1.1);
  }

  .info-panel {
    display: flex;
    flex-direction: column;
    gap: 16px;
    min-width: 200px;
    max-width: 240px;
  }

  .status-box {
    background: rgba(255,255,255,0.08);
    border: 1px solid rgba(255,255,255,0.15);
    border-radius: 8px;
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .status-box h2 {
    font-size: 1rem;
    color: #c8b89a;
    text-transform: uppercase;
    letter-spacing: 1px;
  }

  .turn-indicator {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 1rem;
    font-weight: bold;
  }

  .turn-dot {
    width: 20px;
    height: 20px;
    border-radius: 50%;
    border: 2px solid #aaa;
    flex-shrink: 0;
  }

  .turn-dot.white {
    background-color: #f0d9b5;
    border-color: #888;
  }

  .turn-dot.black {
    background-color: #1a1a1a;
    border-color: #aaa;
  }

  .game-status {
    font-size: 1.1rem;
    font-weight: bold;
    padding: 8px 12px;
    border-radius: 6px;
    text-align: center;
  }

  .game-status.active {
    background: rgba(100,200,100,0.15);
    color: #7dcf7d;
  }

  .game-status.check {
    background: rgba(230,150,50,0.2);
    color: #f0a830;
  }

  .game-status.checkmate {
    background: rgba(220,50,50,0.2);
    color: #e74c3c;
  }

  .game-status.stalemate {
    background: rgba(100,100,200,0.2);
    color: #7a7ae0;
  }

  .btn-new-game {
    background: linear-gradient(135deg, #5a3e2b, #8b6245);
    color: #f0d9b5;
    border: none;
    border-radius: 8px;
    padding: 12px 20px;
    font-size: 1rem;
    font-weight: bold;
    cursor: pointer;
    letter-spacing: 1px;
    transition: background 0.2s, transform 0.1s;
    box-shadow: 0 4px 12px rgba(0,0,0,0.3);
  }

  .btn-new-game:hover {
    background: linear-gradient(135deg, #6e4f36, #a07540);
    transform: translateY(-1px);
  }

  .btn-new-game:active {
    transform: translateY(0);
  }

  .move-history-box {
    background: rgba(255,255,255,0.08);
    border: 1px solid rgba(255,255,255,0.15);
    border-radius: 8px;
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    max-height: 320px;
    overflow: hidden;
  }

  .move-history-box h2 {
    font-size: 1rem;
    color: #c8b89a;
    text-transform: uppercase;
    letter-spacing: 1px;
    flex-shrink: 0;
  }

  .move-history-list {
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 2px;
    flex: 1;
  }

  .move-history-list::-webkit-scrollbar {
    width: 4px;
  }

  .move-history-list::-webkit-scrollbar-track {
    background: rgba(255,255,255,0.05);
  }

  .move-history-list::-webkit-scrollbar-thumb {
    background: rgba(255,255,255,0.2);
    border-radius: 2px;
  }

  .move-entry {
    display: flex;
    gap: 8px;
    font-size: 0.82rem;
    color: #c0b090;
    padding: 2px 4px;
    border-radius: 3px;
  }

  .move-entry:nth-child(even) {
    background: rgba(255,255,255,0.04);
  }

  .move-num {
    color: #888;
    min-width: 24px;
    flex-shrink: 0;
  }

  .move-white {
    min-width: 56px;
    flex-shrink: 0;
  }

  .move-black {
    min-width: 56px;
  }

  @media (max-width: 700px) {
    .chess-board {
      grid-template-columns: repeat(8, 44px);
      grid-template-rows: repeat(8, 44px);
    }
    .chess-square {
      width: 44px;
      height: 44px;
    }
    .chess-piece {
      font-size: 30px;
    }
    .chess-square.legal-capture::after {
      width: 42px;
      height: 42px;
    }
    .chess-square.legal-move::after {
      width: 18px;
      height: 18px;
    }
    .game-container {
      flex-direction: column;
      align-items: center;
    }
    .info-panel {
      max-width: 100%;
      width: 100%;
    }
  }
`;
document.head.appendChild(style);

function bootstrap(): void {
  const appDiv = document.getElementById('app');
  const container = appDiv ?? document.body;

  if (!appDiv) {
    const div = document.createElement('div');
    div.id = 'app';
    document.body.appendChild(div);
    const gameManager = new GameManager();
    renderApp(div, gameManager);
    return;
  }

  const gameManager = new GameManager();
  renderApp(container, gameManager);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}