// bloom-deps:

export function injectStyles(): void {
  if (document.querySelector('style[data-xiangqi-styles]')) {
    return;
  }

  const css = `
.game-board {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.board-row {
  display: flex;
  flex-direction: row;
}

.board-cell {
  width: 50px;
  height: 50px;
  border: 1px solid #000;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 20px;
  background-color: #f0d9b5;
  position: relative;
}

.board-cell.selected {
  background-color: #ffff00;
}

.board-cell.legal-move {
  background-color: #90ee90;
}

.board-cell.in-check {
  background-color: #ff6666;
}

.red-piece {
  color: #cc0000;
}

.black-piece {
  color: #000000;
}

.game-status {
  text-align: center;
  margin: 10px;
  font-size: 18px;
}

.new-game-btn {
  padding: 8px 16px;
  font-size: 16px;
  cursor: pointer;
  margin: 10px;
}

.game-over-message {
  font-size: 24px;
  font-weight: bold;
  margin: 10px;
}

.turn-indicator {
  font-size: 18px;
  margin: 5px;
}

.check-warning {
  color: red;
  font-weight: bold;
  margin-left: 10px;
}
`;

  const style = document.createElement('style');
  style.setAttribute('data-xiangqi-styles', '');
  style.textContent = css;
  document.head.appendChild(style);
}