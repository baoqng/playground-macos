// bloom-deps:

export class StatusLog {
  private statusLogDiv: HTMLDivElement;

  constructor(container: HTMLElement) {
    this.statusLogDiv = document.createElement('div');
    this.statusLogDiv.className = 'status-log';
    container.appendChild(this.statusLogDiv);
  }

  addMessage(message: string): void {
    const entry = document.createElement('div');
    entry.className = 'log-entry';
    entry.textContent = message;
    this.statusLogDiv.appendChild(entry);
    this.statusLogDiv.scrollTop = this.statusLogDiv.scrollHeight;
  }

  clear(): void {
    while (this.statusLogDiv.firstChild) {
      this.statusLogDiv.removeChild(this.statusLogDiv.firstChild);
    }
  }
}