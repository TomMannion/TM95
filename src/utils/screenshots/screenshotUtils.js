/**
 * Screenshot capture utilities
 * Captures the current desktop state as a canvas for the fabric animation
 */
import html2canvas from 'html2canvas';

/**
 * Creates a fallback canvas with Windows 95 styling
 * Used when screenshot capture fails
 * @returns {HTMLCanvasElement}
 */
function createFallbackCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const ctx = canvas.getContext('2d');

  // Windows 95 teal background
  ctx.fillStyle = '#008080';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Add some texture
  ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
  for (let i = 0; i < 50; i++) {
    ctx.fillRect(
      Math.random() * canvas.width,
      Math.random() * canvas.height,
      2,
      2
    );
  }

  return canvas;
}

/**
 * Captures the desktop as a canvas using html2canvas
 * @returns {Promise<HTMLCanvasElement>} Canvas containing the screenshot
 */
export async function captureDesktopEnhanced() {
  try {
    const canvas = await html2canvas(document.body, {
      allowTaint: true,
      useCORS: true,
      logging: false,
      width: window.innerWidth,
      height: window.innerHeight,
      windowWidth: window.innerWidth,
      windowHeight: window.innerHeight,
      x: 0,
      y: 0,
      scrollX: 0,
      scrollY: 0,
      backgroundColor: '#008080',
      ignoreElements: (element) => {
        // Ignore the shutdown dialog itself
        return element.classList?.contains('shutdown-dialog') ||
               element.id === 'shutdown-dialog';
      }
    });

    return canvas;
  } catch (error) {
    console.error('html2canvas failed:', error);
    return createFallbackCanvas();
  }
}
