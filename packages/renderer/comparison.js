// The overlay occupies the same registered frame as the model. Keep sizing,
// source permissions and point editing in the application that owns the photo.
export function mixComparison(photo, divider, mode, percent = 50) {
  const value = Math.max(0, Math.min(100, percent));
  const wipe = mode === 'wipe';
  photo.style.clipPath = wipe ? 'inset(0 '+(100-value)+'% 0 0)' :
    mode === 'model' ? 'inset(0 100% 0 0)' : 'none';
  photo.style.opacity = mode === 'fade' ? value/100 : 1;
  divider.hidden = !wipe;
  divider.style.left = value+'%';
  divider.setAttribute('aria-valuenow', Math.round(value));
}
