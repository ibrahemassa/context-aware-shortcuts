import type { Context, ShortcutHandler, ShortcutOptions, RegisteredShortcut } from './types';
import { parseKeyCombo } from './key-parser';

export class ContextImpl implements Context {
  public readonly name: string;
  public readonly shortcuts = new Map<string, RegisteredShortcut>();

  constructor(name: string) {
    this.name = name;
  }

  on(keyCombo: string, handler: ShortcutHandler, options: ShortcutOptions = {}): void {
    const parsedCombo = parseKeyCombo(keyCombo);
    const normalizedOptions: Required<ShortcutOptions> = {
      allowInInputs: options.allowInInputs ?? false,
    };

    const shortcut: RegisteredShortcut = {
      combo: parsedCombo,
      handler,
      options: normalizedOptions,
    };

    this.shortcuts.set(keyCombo, shortcut);
  }

  findMatchingShortcut(keyCombo: string): RegisteredShortcut | undefined {
    return this.shortcuts.get(keyCombo);
  }

  getAllShortcuts(): RegisteredShortcut[] {
    return Array.from(this.shortcuts.values());
  }

  remove(keyCombo: string): boolean {
    return this.shortcuts.delete(keyCombo);
  }

  clear(): void {
    this.shortcuts.clear();
  }

  isEmpty(): boolean {
    return this.shortcuts.size === 0;
  }
}
