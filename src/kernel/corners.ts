/**
 * The corner pictures are ornaments, so a metered or genuinely slow connection does not get them
 * at all: this takes them off the page, and their shapes out of the Stars' mask. Everywhere else
 * they are photographs like any other (photos.ts), and corners.css shows the ones the theme wants.
 */
export function mountCorners(): void {
  const { connection } = navigator as { connection?: { saveData?: boolean; effectiveType?: string } };
  if (connection?.saveData !== true && !/^(slow-)?2g$/.test(connection?.effectiveType ?? '')) return;
  for (const photo of document.querySelectorAll('.kernel-corners .photo')) photo.remove();
  for (const stem of ['plate', 'car', 'eye']) {
    document.documentElement.style.setProperty(`--${stem}-shape`, 'none');
  }
}
