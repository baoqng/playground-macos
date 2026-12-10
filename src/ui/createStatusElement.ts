// bloom-deps:

export function createStatusElement(): HTMLElement {
  if (typeof document === 'undefined' || typeof document.createElement !== 'function') {
    throw new Error('document is not available or document.createElement is not a function');
  }

  const statusElement = document.createElement('div');
  statusElement.className = 'status-bar';
  statusElement.id = 'status-bar';
  statusElement.textContent = 'White to move';

  return statusElement;
}