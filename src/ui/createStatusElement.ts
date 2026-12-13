// bloom-deps:

export function createStatusElement(): HTMLElement {
  const container = document.createElement('div');
  container.id = 'game-status';
  container.style.marginTop = '10px';
  container.style.fontSize = '18px';
  container.style.fontFamily = 'sans-serif';

  const turnDisplay = document.createElement('span');
  turnDisplay.id = 'turn-display';
  turnDisplay.textContent = 'Current Turn: Red';
  turnDisplay.style.margin = '5px 10px';
  turnDisplay.style.display = 'block';

  const statusDisplay = document.createElement('span');
  statusDisplay.id = 'status-display';
  statusDisplay.textContent = 'Status: Playing';
  statusDisplay.style.margin = '5px 10px';
  statusDisplay.style.display = 'block';

  const capturedRed = document.createElement('div');
  capturedRed.id = 'captured-red';
  capturedRed.textContent = 'Red captured: ';
  capturedRed.style.margin = '5px 10px';
  capturedRed.style.display = 'block';

  const capturedBlack = document.createElement('div');
  capturedBlack.id = 'captured-black';
  capturedBlack.textContent = 'Black captured: ';
  capturedBlack.style.margin = '5px 10px';
  capturedBlack.style.display = 'block';

  container.appendChild(turnDisplay);
  container.appendChild(statusDisplay);
  container.appendChild(capturedRed);
  container.appendChild(capturedBlack);

  return container;
}