/**
 * Desktop Background Styles Utility
 *
 * Generates CSS styles for desktop background based on configuration
 * Supports: solid colors, images with various repeat/sizing modes
 */

/**
 * Generate CSS string for desktop background styling
 * @param {Object} desktopBackground - Background configuration from store
 * @param {string} desktopBackground.type - 'color' or 'image'
 * @param {string} desktopBackground.value - Color hex or image URL
 * @param {string} desktopBackground.repeatMode - Image display mode
 * @returns {string} CSS string to inject into style tag
 */
export function getDesktopBackgroundStyles(desktopBackground) {
  if (!desktopBackground) {
    return ''
  }

  if (desktopBackground.type === 'image') {
    const repeatMode = desktopBackground.repeatMode || 'cover'
    const imageUrl = desktopBackground.value

    switch (repeatMode) {
      case 'cover':
        return `
          .desktop-container {
            background-image: url(${imageUrl}) !important;
            background-size: cover !important;
            background-position: center !important;
            background-repeat: no-repeat !important;
          }
        `

      case 'center':
        return `
          .desktop-container {
            background-image: url(${imageUrl}) !important;
            background-size: auto !important;
            background-position: center !important;
            background-repeat: no-repeat !important;
          }
        `

      case 'tile-small':
        return `
          .desktop-container {
            background-image: url(${imageUrl}) !important;
            background-size: 10% !important;
            background-position: top left !important;
            background-repeat: repeat !important;
          }
        `

      case 'tile-medium':
        return `
          .desktop-container {
            background-image: url(${imageUrl}) !important;
            background-size: 20% !important;
            background-position: top left !important;
            background-repeat: repeat !important;
          }
        `

      case 'tile-large':
        return `
          .desktop-container {
            background-image: url(${imageUrl}) !important;
            background-size: 35% !important;
            background-position: top left !important;
            background-repeat: repeat !important;
          }
        `

      case 'tile': // Backward compatibility
        return `
          .desktop-container {
            background-image: url(${imageUrl}) !important;
            background-size: 20% !important;
            background-position: top left !important;
            background-repeat: repeat !important;
          }
        `

      default:
        // Default to cover mode
        return `
          .desktop-container {
            background-image: url(${imageUrl}) !important;
            background-size: cover !important;
            background-position: center !important;
            background-repeat: no-repeat !important;
          }
        `
    }
  } else {
    // Solid color background
    return `
      .desktop-container {
        background-color: ${desktopBackground.value} !important;
      }
    `
  }
}
