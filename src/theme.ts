export type ThemePreference = 'light' | 'dark' | 'system';
export const themeKey = 'capstone-theme';
export function validTheme(value: unknown): ThemePreference {
  return value === 'light' || value === 'dark' ? value : 'system';
}
export function resolveTheme(preference: ThemePreference, systemDark: boolean) {
  return preference === 'system' ? (systemDark ? 'dark' : 'light') : preference;
}
// Runs before the first paint so saved dark mode never flashes a light dashboard.
export const themeBootstrap = `(()=>{let p='system';try{const s=localStorage.getItem('${themeKey}');if(s==='light'||s==='dark')p=s}catch{}const dark=p==='dark'||(p==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.dataset.theme=dark?'dark':'light';document.documentElement.style.colorScheme=dark?'dark':'light'})()`;
