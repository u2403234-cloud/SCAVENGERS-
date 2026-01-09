# 3D Shape Viewer

An interactive 3D object viewer built with Three.js.

## Features

- 🎲 Rotating 3D cube with gradient colors
- 🖱️ Click to stop/start auto-rotation
- 🔄 Drag to manually rotate the object
- ✨ Hover effects with glow animation
- 📊 Information panel showing object properties
- 📱 Fully responsive design

## Demo

Simply open `index.html` in any modern web browser.

## Controls

| Action | Effect |
|--------|--------|
| **Hover** | Cube glows and slightly enlarges |
| **Click** | Toggle auto-rotation on/off |
| **Drag** | Manually rotate the cube (when rotation is stopped) |

## Technologies

- **Three.js** (r128) - 3D rendering library
- **Vanilla JavaScript** - No framework dependencies
- **CSS3** - Modern styling with gradients and animations

## How It Works

1. **Scene Setup**: Creates a Three.js scene with perspective camera
2. **Geometry**: BoxGeometry with MeshStandardMaterial
3. **Lighting**: Ambient + Point light for realistic shading
4. **Raycasting**: Detects mouse hover and click on the 3D object
5. **Animation**: requestAnimationFrame loop for smooth rotation

## Browser Support

Works in all modern browsers with WebGL support:
- Chrome
- Firefox
- Safari
- Edge

## License

MIT
