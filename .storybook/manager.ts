import { addons } from 'storybook/manager-api';
import { create } from 'storybook/theming';
import { GLOBALS_UPDATED, SET_GLOBALS } from 'storybook/internal/core-events';
import { version } from '../package.json';

/*
 * The Storybook chrome (sidebar, toolbar, addon panel) always takes the opposite brightness of the
 * preview, so the design system never blends into the tool around it. Light preview → dark chrome,
 * dark preview → light chrome. The palettes copy the Gridline tokens (tokens.css): the manager is a
 * separate document and cannot read the --gl-* variables.
 */
// Storybook renders a text-only brand title as HTML: the name, then the package version as a ruled mono tag.
const versionTag =
  `<span style="display:inline-block;margin-left:8px;padding:0 6px;border:1px solid currentColor;border-radius:2px;` +
  `font-family:'JetBrains Mono Variable','JetBrains Mono',ui-monospace,monospace;font-size:10px;font-weight:400;` +
  `line-height:18px;letter-spacing:0.03em;vertical-align:middle;opacity:0.7">v${version}</span>`;

const shared = {
  brandTitle: `Gridline UI${versionTag}`,
  fontBase: "'Inter Variable', Inter, system-ui, sans-serif",
  fontCode: "'JetBrains Mono Variable', 'JetBrains Mono', ui-monospace, monospace",
  appBorderRadius: 2,
  inputBorderRadius: 2,
};

const lightChrome = create({
  ...shared,
  base: 'light',
  colorPrimary: '#1c3454',
  colorSecondary: '#1c3454',
  appBg: '#f6f7f8',
  appContentBg: '#ffffff',
  appPreviewBg: '#ffffff',
  appBorderColor: 'rgba(28, 52, 84, 0.32)',
  textColor: '#15171a',
  textMutedColor: 'rgba(21, 23, 26, 0.66)',
  textInverseColor: '#ffffff',
  barBg: '#ffffff',
  barTextColor: 'rgba(21, 23, 26, 0.66)',
  barSelectedColor: '#1c3454',
  barHoverColor: '#1c3454',
  inputBg: '#ffffff',
  inputBorder: 'rgba(28, 52, 84, 0.32)',
  inputTextColor: '#15171a',
});

const darkChrome = create({
  ...shared,
  base: 'dark',
  colorPrimary: '#c4d4e8',
  colorSecondary: '#7ca8e8',
  appBg: '#0f1113',
  appContentBg: '#15181b',
  appPreviewBg: '#0f1113',
  appBorderColor: 'rgba(196, 212, 232, 0.32)',
  textColor: '#ecebe6',
  textMutedColor: 'rgba(236, 235, 230, 0.68)',
  textInverseColor: '#0f1113',
  barBg: '#15181b',
  barTextColor: 'rgba(236, 235, 230, 0.68)',
  barSelectedColor: '#c4d4e8',
  barHoverColor: '#c4d4e8',
  inputBg: '#0f1113',
  inputBorder: 'rgba(196, 212, 232, 0.32)',
  inputTextColor: '#ecebe6',
});

const chromeFor = (previewTheme: unknown) => (previewTheme === 'dark' ? lightChrome : darkChrome);

// The preview starts light (initialGlobals in preview.tsx), so the chrome starts dark.
addons.setConfig({ theme: darkChrome });

addons.register('gridline/inverse-chrome', (api) => {
  const apply = ({ globals }: { globals?: Record<string, unknown> }) => {
    api.setOptions({ theme: chromeFor(globals?.theme) });
  };
  // SET_GLOBALS fires when the preview loads (including ?globals=theme:dark in the URL);
  // GLOBALS_UPDATED fires on every toolbar change.
  api.on(SET_GLOBALS, apply);
  api.on(GLOBALS_UPDATED, apply);
});
