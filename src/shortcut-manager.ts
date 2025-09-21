import type { ShortcutManager, Context, ShortcutHandler, ShortcutOptions, RegisteredShortcut } from './types';
import { ContextImpl } from './context';
import { matchesKeyCombo, shouldIgnoreInput } from './key-parser';

export class ShortcutManagerImpl implements ShortcutManager {
  private contexts = new Map<string, ContextImpl>();
  private contextStack: string[] = [];
  private keydownHandler: ((event: KeyboardEvent) => void) | null = null;
  private isListening = false;

  constructor() {
    this.setupGlobalListener();
  }

  context(name: string, setup: (ctx: Context) => void): void {
    if (!name || typeof name !== 'string') {
      throw new Error('Context name must be a non-empty string');
    }

    const context = new ContextImpl(name);
    this.contexts.set(name, context);
    
    setup(context);
  }

  push(name: string): void {
    if (!this.contexts.has(name)) {
      throw new Error(`Context '${name}' does not exist`);
    }

    const existingIndex = this.contextStack.indexOf(name);
    if (existingIndex !== -1) {
      this.contextStack.splice(existingIndex, 1);
    }
    this.contextStack.push(name);
  }

  pop(): void {
    if (this.contextStack.length === 0) {
      throw new Error('Cannot pop from empty context stack');
    }

    this.contextStack.pop();
  }

  clear(): void {
    this.contexts.clear();
    this.contextStack = [];
  }

  getContextStack(): string[] {
    return [...this.contextStack];
  }

  hasContext(name: string): boolean {
    return this.contexts.has(name);
  }

  private setupGlobalListener(): void {
    if (this.isListening) {
      return;
    }

    this.keydownHandler = (event: KeyboardEvent) => {
      this.handleKeydown(event);
    };

    document.addEventListener('keydown', this.keydownHandler);
    this.isListening = true;
  }

  private handleKeydown(event: KeyboardEvent): void {
    for (let i = this.contextStack.length - 1; i >= 0; i--) {
      const contextName = this.contextStack[i];
      const context = this.contexts.get(contextName);
      
      if (!context) {
        continue;
      }

      const matchingShortcut = this.findMatchingShortcut(context, event);
      
      if (matchingShortcut) {
        if (shouldIgnoreInput(event) && !matchingShortcut.options.allowInInputs) {
          continue;
        }

        event.preventDefault();
        event.stopPropagation();
        matchingShortcut.handler(event);
        return;
      }
    }
  }

  private findMatchingShortcut(context: ContextImpl, event: KeyboardEvent): RegisteredShortcut | undefined {
    for (const shortcut of context.getAllShortcuts()) {
      if (matchesKeyCombo(event, shortcut.combo)) {
        return shortcut;
      }
    }
    return undefined;
  }

  destroy(): void {
    if (this.keydownHandler && this.isListening) {
      document.removeEventListener('keydown', this.keydownHandler);
      this.isListening = false;
    }
    this.clear();
  }
}

export type { ShortcutManager, Context, ShortcutHandler, ShortcutOptions } from './types';
