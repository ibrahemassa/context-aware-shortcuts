import { ShortcutManagerImpl } from './shortcut-manager';
import type { ShortcutManager } from './types';

export function createShortcutManager(): ShortcutManager {
  return new ShortcutManagerImpl();
}
