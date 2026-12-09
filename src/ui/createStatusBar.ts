// bloom-deps:

export function createStatusBar(): HTMLElement {
  try {
    const statusBar = document.createElement('div');
    statusBar.classList.add('status-bar');
    return statusBar;
  } catch (error) {
    throw new Error(`Failed to create status bar element: ${error instanceof Error ? error.message : String(error)}`);
  }
}