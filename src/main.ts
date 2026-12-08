import { initApp } from './ui/initApp';

if (typeof document !== 'undefined') {
  const appEl = document.getElementById('app');
  if (!appEl) {
    const div = document.createElement('div');
    div.id = 'app';
    document.body.appendChild(div);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      initApp();
    });
  } else {
    initApp();
  }
}

export { initApp };