import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createShortcutManager } from '../src/factory';

describe('Integration Tests', () => {
  let manager: ReturnType<typeof createShortcutManager>;
  let addEventListenerSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    manager = createShortcutManager();
    addEventListenerSpy = vi.spyOn(document, 'addEventListener');
  });

  afterEach(() => {
    manager.clear();
    vi.clearAllMocks();
  });

  it('should handle complex nested context scenarios', () => {
    const globalHandler = vi.fn();
    const modalHandler = vi.fn();
    const editorHandler = vi.fn();

    // Set up global shortcuts
    manager.context('global', (ctx) => {
      ctx.on('ctrl+s', globalHandler);
      ctx.on('ctrl+n', globalHandler);
    });

    // Set up modal shortcuts
    manager.context('modal', (ctx) => {
      ctx.on('escape', modalHandler);
      ctx.on('ctrl+s', modalHandler);
    });

    // Set up editor shortcuts
    manager.context('editor', (ctx) => {
      ctx.on('ctrl+s', editorHandler);
      ctx.on('ctrl+z', editorHandler);
    });

    // Start with global context
    manager.push('global');

    // Simulate opening a modal
    manager.push('modal');

    // Simulate opening an editor within the modal
    manager.push('editor');

    // Test that editor shortcuts take precedence
    const ctrlSEvent = new KeyboardEvent('keydown', {
      key: 's',
      ctrlKey: true,
      target: document.body,
    });
    ctrlSEvent.preventDefault = vi.fn();
    ctrlSEvent.stopPropagation = vi.fn();

    // Get the keydown handler from the manager
    const keydownHandler = (manager as any).keydownHandler;
    keydownHandler(ctrlSEvent);

    expect(editorHandler).toHaveBeenCalledWith(ctrlSEvent);
    expect(modalHandler).not.toHaveBeenCalled();
    expect(globalHandler).not.toHaveBeenCalled();

    // Test escape key (only in modal)
    const escapeEvent = new KeyboardEvent('keydown', {
      key: 'Escape',
      target: document.body,
    });
    escapeEvent.preventDefault = vi.fn();
    escapeEvent.stopPropagation = vi.fn();

    keydownHandler(escapeEvent);

    expect(modalHandler).toHaveBeenCalledWith(escapeEvent);

    // Close editor, test modal shortcuts
    manager.pop();

    const ctrlSEvent2 = new KeyboardEvent('keydown', {
      key: 's',
      ctrlKey: true,
      target: document.body,
    });
    ctrlSEvent2.preventDefault = vi.fn();
    ctrlSEvent2.stopPropagation = vi.fn();

    keydownHandler(ctrlSEvent2);

    expect(modalHandler).toHaveBeenCalledWith(ctrlSEvent2);
    expect(globalHandler).not.toHaveBeenCalled();

    // Close modal, test global shortcuts
    manager.pop();

    const ctrlNEvent = new KeyboardEvent('keydown', {
      key: 'n',
      ctrlKey: true,
      target: document.body,
    });
    ctrlNEvent.preventDefault = vi.fn();
    ctrlNEvent.stopPropagation = vi.fn();

    keydownHandler(ctrlNEvent);

    expect(globalHandler).toHaveBeenCalledWith(ctrlNEvent);
  });

  it('should handle input field behavior correctly', () => {
    const globalHandler = vi.fn();
    const inputHandler = vi.fn();

    manager.context('global', (ctx) => {
      ctx.on('ctrl+k', globalHandler);
    });

    manager.context('input-context', (ctx) => {
      ctx.on('ctrl+k', inputHandler, { allowInInputs: true });
    });

    manager.push('global');
    manager.push('input-context');

    const keydownHandler = (manager as any).keydownHandler;

    // Test in regular element - should call input-context handler
    const regularEvent = new KeyboardEvent('keydown', {
      key: 'k',
      ctrlKey: true,
      target: document.body,
    });
    regularEvent.preventDefault = vi.fn();
    regularEvent.stopPropagation = vi.fn();

    keydownHandler(regularEvent);

    expect(inputHandler).toHaveBeenCalledWith(regularEvent);
    expect(globalHandler).not.toHaveBeenCalled();

    // Test in input field - should still call input-context handler
    const input = document.createElement('input');
    const inputEvent = new KeyboardEvent('keydown', {
      key: 'k',
      ctrlKey: true,
      target: input,
    });
    inputEvent.preventDefault = vi.fn();
    inputEvent.stopPropagation = vi.fn();

    keydownHandler(inputEvent);

    expect(inputHandler).toHaveBeenCalledWith(inputEvent);
    expect(globalHandler).not.toHaveBeenCalled();
  });

  it('should handle multiple shortcuts in same context', () => {
    const saveHandler = vi.fn();
    const newHandler = vi.fn();
    const undoHandler = vi.fn();

    manager.context('editor', (ctx) => {
      ctx.on('ctrl+s', saveHandler);
      ctx.on('ctrl+n', newHandler);
      ctx.on('ctrl+z', undoHandler);
    });

    manager.push('editor');

    const keydownHandler = (manager as any).keydownHandler;

    // Test save shortcut
    const saveEvent = new KeyboardEvent('keydown', {
      key: 's',
      ctrlKey: true,
      target: document.body,
    });
    saveEvent.preventDefault = vi.fn();
    saveEvent.stopPropagation = vi.fn();

    keydownHandler(saveEvent);

    expect(saveHandler).toHaveBeenCalledWith(saveEvent);
    expect(newHandler).not.toHaveBeenCalled();
    expect(undoHandler).not.toHaveBeenCalled();

    // Test new shortcut
    const newEvent = new KeyboardEvent('keydown', {
      key: 'n',
      ctrlKey: true,
      target: document.body,
    });
    newEvent.preventDefault = vi.fn();
    newEvent.stopPropagation = vi.fn();

    keydownHandler(newEvent);

    expect(newHandler).toHaveBeenCalledWith(newEvent);
    expect(undoHandler).not.toHaveBeenCalled();

    // Test undo shortcut
    const undoEvent = new KeyboardEvent('keydown', {
      key: 'z',
      ctrlKey: true,
      target: document.body,
    });
    undoEvent.preventDefault = vi.fn();
    undoEvent.stopPropagation = vi.fn();

    keydownHandler(undoEvent);

    expect(undoHandler).toHaveBeenCalledWith(undoEvent);
  });

  it('should handle context stack edge cases', () => {
    const handler1 = vi.fn();
    const handler2 = vi.fn();

    manager.context('context1', (ctx) => {
      ctx.on('ctrl+k', handler1);
    });

    manager.context('context2', (ctx) => {
      ctx.on('ctrl+k', handler2);
    });

    // Test pushing same context multiple times
    manager.push('context1');
    manager.push('context2');
    manager.push('context1'); // Should move to top

    expect(manager.getContextStack()).toEqual(['context2', 'context1']);

    // Test popping all contexts
    manager.pop(); // context1
    manager.pop(); // context2
    expect(manager.getContextStack()).toEqual([]);

    // Test popping from empty stack
    expect(() => manager.pop()).toThrow('Cannot pop from empty context stack');
  });
});
