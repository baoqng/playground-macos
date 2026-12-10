// bloom-deps:

export function createStatusDisplay(): HTMLDivElement {
  const div = document.createElement('div');
  div.className = 'status-display';
  div.textContent = 'White to move';
  return div;
}