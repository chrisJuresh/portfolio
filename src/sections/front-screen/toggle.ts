import { followSystemTheme, onThemeChange, theme, toggleTheme } from '../../kernel/theme';

export function mountToggle(toggle: HTMLElement | null): void {
  followSystemTheme();
  if (!toggle) return;
  const reflect = () => toggle.setAttribute('aria-checked', String(theme() === 'dark'));
  reflect();
  onThemeChange(reflect);
  toggle.addEventListener('click', () => {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still || !document.startViewTransition) toggleTheme();
    else document.startViewTransition(() => void toggleTheme());
  });
}
