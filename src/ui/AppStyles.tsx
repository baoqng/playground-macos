// bloom-deps: react@^18

import React from 'react';

const css = `
.board {
  display: grid;
  grid-template-columns: repeat(9, 60px);
  grid-template-rows: repeat(10, 60px);
  border: 2px solid #333;
  margin: 20px auto;
  width: fit-content;
}

.cell {
  width: 60px;
  height: 60px;
  border: 1px solid #333;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  cursor: pointer;
  background-color: #f0d9b5;
  user-select: none;
}

.cell.selected {
  background-color: #ffff00;
}

.cell.legal-move {
  background-color: #90ee90;
}

.cell.in-check {
  background-color: #ff6b6b;
}

.piece-red {
  color: #cc0000;
}

.piece-black {
  color: #000000;
}
`;

export function AppStyles(): JSX.Element {
  return <style>{css}</style>;
}