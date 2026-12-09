// bloom-deps:
export function createStatusElement(): HTMLDivElement {
  const div = document.createElement('div');
  div.className = 'status';
  div.textContent = 'White to move';
  return div;
}