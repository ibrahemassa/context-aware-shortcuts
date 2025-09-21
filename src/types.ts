export interface ShortcutOptions {
  allowInInputs?: boolean;
}

export type ShortcutHandler = (event: KeyboardEvent) => void;

export interface ParsedKeyCombo {
  key: string;
  modifiers: {
    ctrl: boolean;
    alt: boolean;
    shift: boolean;
    meta: boolean;
  };
}

export interface RegisteredShortcut {
  combo: ParsedKeyCombo;
  handler: ShortcutHandler;
  options: Required<ShortcutOptions>;
}

export interface Context {
  name: string;
  shortcuts: Map<string, RegisteredShortcut>;
  on(keyCombo: string, handler: ShortcutHandler, options?: ShortcutOptions): void;
}

export interface ShortcutManager {
  context(name: string, setup: (ctx: Context) => void): void;
  push(name: string): void;
  pop(): void;
  clear(): void;
  getContextStack(): string[];
  hasContext(name: string): boolean;
}
