// bloom-deps:

export function createGameOverOverlay(): HTMLDivElement {
  const overlay = document.createElement('div');
  overlay.id = 'game-over-overlay';
  overlay.style.display = 'none';
  overlay.textContent = '';
  return overlay;
}

export function showGameOverOverlay(overlay: HTMLDivElement, message: string): void {
  overlay.textContent = message;
  overlay.style.display = 'flex';
}