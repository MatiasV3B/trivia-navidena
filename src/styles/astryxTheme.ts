import { defineTheme } from '@astryxdesign/core/theme';
import { neutralTheme } from '@astryxdesign/theme-neutral';

export const christmasEditorialTheme = defineTheme({
  name: 'christmas-editorial',
  extends: neutralTheme,
  tokens: {
    '--color-accent': ['#155D3B', '#1F7A50'],
  },
});
