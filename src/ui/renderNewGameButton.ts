// bloom-deps:

export function renderNewGameButton(container: HTMLElement, onNewGame: () => void): void {
  if (!(container instanceof HTMLElement)) {
    throw new TypeError('container must be an HTMLElement');
  }

  if (typeof onNewGame !== 'function') {
    throw new TypeError('onNewGame must be a function');
  }

  if (!container.isConnected) {
    throw new DOMException('container is not connected to the document', 'NotSupportedError');
  }

  const button = document.createElement('button');
  button.textContent = 'New Game';
  button.type = 'button';

  button.addEventListener('click', () => {
    onNewGame();
  });

  container.appendChild(button);
}