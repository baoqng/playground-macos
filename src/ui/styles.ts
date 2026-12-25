// bloom-deps:

export function injectStyles(): void {
  if (typeof document === 'undefined' || !document.head) {
    return;
  }

  if (document.getElementById('xiangqi-styles')) {
    return;
  }

  const styleElement = document.createElement('style');
  styleElement.id = 'xiangqi-styles';
  styleElement.textContent = `
.game-container {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.game-board {
  display: grid;
}

.board-row {
  display: flex;
  flex-direction: row;
}

.cell {
  width: 50px;
  height: 50px;
  border: 1px solid #ccc;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  position: relative;
}

.selected {
  background-color: #ffeb3b;
}

.legal-move {
  background-color: #90ee90;
}

.in-check {
  background-color: #ff6b6b;
}

.red-piece {
  color: #cc0000;
}

.black-piece {
  color: #000000;
}

.game-status {
  padding: 10px;
  text-align: center;
}

.status-message {
  font-weight: bold;
  font-size: 18px;
}
`;

  document.head.appendChild(styleElement);
}