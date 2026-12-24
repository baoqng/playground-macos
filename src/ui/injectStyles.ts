// bloom-deps:

export function injectStyles(): void {
  if (document.getElementById('xiangqi-styles')) {
    return;
  }

  const style = document.createElement('style');
  style.id = 'xiangqi-styles';
  style.textContent = `
.board-grid {
  display: flex;
  flex-direction: column;
  align-items: center;
  border: 2px solid #8B4513;
  background-color: #DEB887;
  padding: 10px;
  display: inline-block;
}

.board-row {
  display: flex;
  flex-direction: row;
}

.board-cell {
  width: 56px;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  position: relative;
  border: 1px solid #8B4513;
}

.board-cell.selected {
  background-color: rgba(255, 255, 0, 0.5);
}

.board-cell.legal-target {
  background-color: rgba(0, 255, 0, 0.3);
}

.board-cell.check-highlight {
  background-color: rgba(255, 0, 0, 0.5);
}

.piece {
  font-size: 28px;
  font-weight: bold;
  user-select: none;
}

.piece-red {
  color: #CC0000;
}

.piece-black {
  color: #000000;
}

.status-display {
  font-size: 20px;
  margin: 16px 0;
  font-weight: bold;
  text-align: center;
}

.status-display.game-over {
  color: #CC0000;
}

.new-game-btn {
  font-size: 16px;
  padding: 8px 24px;
  cursor: pointer;
  margin: 8px 0;
}

.app-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
  font-family: sans-serif;
}
`;

  document.head.appendChild(style);
}