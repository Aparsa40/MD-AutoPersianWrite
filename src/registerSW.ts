export function registerServiceWorker() {
  if (typeof window === 'undefined') return;

  // Electron loads the built app via file:// where Service Workers are
  // unsupported; registering would only produce console errors.
  if (window.location.protocol === 'file:') return;

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('/sw.js')
        .then((registration) => {
          console.log('Service Worker registered:', registration.scope);
        })
        .catch((error) => {
          console.error('Service Worker registration failed:', error);
        });
    });
  }
}
