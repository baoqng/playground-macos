// bloom-deps:

export function renderMoveHistory(container: HTMLElement, moveHistory: string[]): void {
  if (container === null || container === undefined) {
    throw new Error('container must not be null or undefined');
  }

  if (!(container instanceof HTMLElement)) {
    throw new TypeError('container must be a valid HTMLElement');
  }

  if (!Array.isArray(moveHistory)) {
    throw new TypeError('moveHistory must be an array');
  }

  for (let i = 0; i < moveHistory.length; i++) {
    if (typeof moveHistory[i] !== 'string') {
      throw new TypeError(`moveHistory[${i}] must be a string`);
    }
  }

  container.innerHTML = '';

  if (moveHistory.length === 0) {
    return;
  }

  const table = document.createElement('table');
  table.className = 'move-history-table';

  const tbody = document.createElement('tbody');

  const totalPairs = Math.ceil(moveHistory.length / 2);

  for (let pair = 0; pair < totalPairs; pair++) {
    const row = document.createElement('tr');
    row.className = 'move-history-row';

    const moveNumber = pair + 1;

    const numberCell = document.createElement('td');
    numberCell.className = 'move-number';
    numberCell.textContent = `${moveNumber}.`;
    row.appendChild(numberCell);

    const whiteIndex = pair * 2;
    const whiteCell = document.createElement('td');
    whiteCell.className = 'move-white';
    whiteCell.textContent = moveHistory[whiteIndex];
    row.appendChild(whiteCell);

    const blackCell = document.createElement('td');
    blackCell.className = 'move-black';

    const blackIndex = pair * 2 + 1;
    if (blackIndex < moveHistory.length) {
      blackCell.textContent = moveHistory[blackIndex];
    } else {
      blackCell.textContent = '';
    }

    row.appendChild(blackCell);
    tbody.appendChild(row);
  }

  table.appendChild(tbody);
  container.appendChild(table);
}