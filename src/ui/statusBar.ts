// bloom-deps:

export function createStatusBar(): HTMLDivElement {
  const statusBar = document.createElement('div');
  statusBar.id = 'status-bar';
  statusBar.textContent = '';
  return statusBar;
}

export function updateStatusBar(statusBar: HTMLDivElement, message: string): void {
  statusBar.textContent = message;
}