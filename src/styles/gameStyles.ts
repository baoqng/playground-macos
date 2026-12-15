// bloom-deps:

export function getGameStyles(): string {
  return `
.game-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  font-family: sans-serif;
}

.game-board {
  display: flex;
  flex-direction: column;
  border: 2px solid #333;
  margin: 20px auto;
}

.board-row {
  display: flex;
  flex-direction: row;
}

.board-cell {
  width: 60px;
  height: 60px;
  border: 1px solid #333;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  background-color: #f0d9b5;
  position: relative;
}

.board-cell:hover {
  background-color: #e0c9a5;
}

.cell-selected {
  background-color: #7fc97f;
}

.cell-legal-move {
  background-color: #aaf0aa;
}

.cell-check {
  background-color: #ff6b6b;
}

.piece-red {
  color: #cc0000;
  font-size: 28px;
  font-weight: bold;
  user-select: none;
}

.piece-black {
  color: #000000;
  font-size: 28px;
  font-weight: bold;
  user-select: none;
}

.game-status {
  text-align: center;
  margin: 10px;
  font-size: 20px;
}

.status-gameover {
  color: #cc0000;
  font-weight: bold;
  font-size: 24px;
}

.status-turn {
  color: #333;
}

.status-check {
  color: #cc0000;
  font-weight: bold;
  margin-left: 10px;
}

.new-game-button {
  padding: 10px 20px;
  font-size: 16px;
  cursor: pointer;
  margin: 10px;
  background-color: #4CAF50;
  color: white;
  border: none;
  border-radius: 4px;
}

.new-game-button:hover {
  background-color: #45a049;
}
`;
}