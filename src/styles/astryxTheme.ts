import { defineTheme } from '@astryxdesign/core/theme';
import { neutralTheme } from '@astryxdesign/theme-neutral';

export const christmasEditorialTheme = defineTheme({
  name: 'christmas-editorial',
  extends: neutralTheme,
  tokens: {
    '--color-accent': ['#155D3B', '#1F8A5B'],
    '--color-on-accent': ['#FFFFFF', '#FFFFFF'],
    '--color-text-primary': ['#13241B', '#FFFFFF'],
    '--color-text-secondary': ['#4C6055', 'rgba(255, 255, 255, 0.78)'],
    '--color-text-accent': ['#155D3B', '#FFD166'],
    '--color-background-surface': ['#FFFFFF', 'rgba(10, 36, 25, 0.62)'],
    '--color-background-card': ['#FFFFFF', 'rgba(10, 36, 25, 0.54)'],
    '--color-background-muted': ['#F3F5F4', 'rgba(255, 255, 255, 0.12)'],
    '--color-border': ['rgba(0, 0, 0, 0.12)', 'rgba(255, 255, 255, 0.22)'],
    '--color-border-control': ['rgba(0, 0, 0, 0.22)', 'rgba(255, 255, 255, 0.32)'],
  },
});
