// bloom-deps:

export function injectStyles(): void {
  if (document.head.querySelector('style[data-id="xiangqi-styles"]')) {
    return;
  }

  const style = document.createElement('style');
  style.setAttribute('data-id', 'xiangqi-styles');
  style.textContent = `
.game-board {
  display: grid;
  grid-template-columns: repeat(9, 1fr);
  max-width: 450px;
  border: 2px solid #000;
}

.board-cell {
  width: 50px;
  height: 50px;
  border: 1px solid #000;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  background-color: #f0d9b5;
  position: relative;
}

.board-cell.selected {
  background-color: #ffff00;
}

.board-cell.legal-move {
  background-color: #90ee90;
}

.board-cell.checked {
  background-color: #ff6b6b;
}

.piece {
  font-size: 24px;
  font-weight: bold;
  user-select: none;
}

.red-piece {
  color: #cc0000;
}

.black-piece {
  color: #000000;
}

.game-status {
  font-size: 18px;
  margin: 10px 0;
  font-weight: bold;
}

.new-game-btn {
  padding: 8px 16px;
  font-size: 16px;
  cursor: pointer;
  margin: 10px 0;
}
`;

  document.head.appendChild(style);
}