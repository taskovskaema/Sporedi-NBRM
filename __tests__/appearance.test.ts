import { StyleSheet } from 'react-native';

import { colors, getScheme, setScheme, themed } from '@/theme';

describe('appearance', () => {
  afterEach(() => setScheme('light'));

  it('switches the palette and the styles built from it', () => {
    setScheme('light');
    const styles = themed(() => StyleSheet.create({ box: { backgroundColor: colors.surface } }));
    expect(styles.box.backgroundColor).toBe('#FFFFFF');
    setScheme('dark');
    expect(getScheme()).toBe('dark');
    expect(colors.surface).not.toBe('#FFFFFF');
    expect(styles.box.backgroundColor).toBe(colors.surface);
    expect(colors.white).toBe('#FFFFFF');
  });
});
