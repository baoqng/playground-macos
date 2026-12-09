// bloom-deps:
export function setupStyles(): void {
  if (!document.head) {
    throw new Error('document.head does not exist');
  }

  const style = document.createElement('style');

  style.textContent = `
    .chess-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 20px;
      font-family: Arial, sans-serif;
    }

    .chess-board {
      display: grid;
      grid-template-columns: repeat(8, 1fr);
      grid-template-rows: repeat(8, 1fr);
      width: 480px;
      height: 480px;
      border: 2px solid #333;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
    }

    .square {
      width: 60px;
      height: 60px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      position: relative;
      box-sizing: border-box;
    }

    .light {
      background-color: #f0d9b5;
    }

    .dark {
      background-color: #b58863;
    }

    .highlight::after {
      content: '';
      position: absolute;
      width: 30%;
      height: 30%;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(0, 0, 0, 0.4) 0%, rgba(0, 0, 0, 0.2) 70%, transparent 100%);
      pointer-events: none;
    }

    .selected {
      border: 3px solid #f6f669;
      box-sizing: border-box;
      background-color: rgba(246, 246, 105, 0.5);
    }

    .light.selected {
      background-color: rgba(246, 246, 105, 0.7);
    }

    .dark.selected {
      background-color: rgba(246, 246, 105, 0.5);
    }

    .piece {
      font-size: 40px;
      text-align: center;
      line-height: 1;
      user-select: none;
      cursor: pointer;
      z-index: 1;
      position: relative;
    }

    .status-bar {
      margin-top: 16px;
      padding: 10px 20px;
      font-size: 18px;
      font-weight: bold;
      text-align: center;
      color: #333;
      background-color: #f5f5f5;
      border: 1px solid #ccc;
      border-radius: 4px;
      min-width: 200px;
    }
  `;

  try {
    document.head.appendChild(style);
  } catch (error) {
    throw new Error(`Failed to append <style> element to document.head: ${error instanceof Error ? error.message : String(error)}`);
  }
}