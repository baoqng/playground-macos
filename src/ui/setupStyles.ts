// bloom-deps:

export function setupStyles(): void {
  if (!document.head) {
    throw new Error('document.head is null or undefined');
  }

  const style = document.createElement('style');

  style.textContent = `
    .chess-board {
      display: grid;
      grid-template-columns: repeat(8, 1fr);
      width: 480px;
      height: 480px;
      border: 2px solid #333;
      box-sizing: border-box;
    }

    .square {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      height: 100%;
      box-sizing: border-box;
      cursor: default;
    }

    .light {
      background-color: #f0d9b5;
    }

    .dark {
      background-color: #b58863;
    }

    .selected {
      background-color: rgba(255, 255, 0, 0.5);
    }

    .legal-move {
      background: radial-gradient(circle, rgba(0,0,0,0.25) 25%, transparent 25%);
    }

    .piece {
      font-size: 2.5rem;
      cursor: pointer;
      user-select: none;
      line-height: 1;
    }

    .status-bar {
      margin-top: 12px;
      padding: 8px 16px;
      font-size: 1.1rem;
      font-family: sans-serif;
      background-color: #f4f4f4;
      border: 1px solid #ccc;
      border-radius: 4px;
      text-align: center;
      min-width: 480px;
      box-sizing: border-box;
    }
  `;

  try {
    document.head.appendChild(style);
  } catch (err) {
    throw new Error(`Failed to append <style> element to document.head: ${err}`);
  }
}