import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createShortcutManager } from '../src/factory';

describe('ShortcutManager', () => {
  let manager: ReturnType<typeof createShortcutManager>;
  let addEventListenerSpy: ReturnType<typeof vi.spyOn>;
  let removeEventListenerSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    manager = createShortcutManager();
    addEventListenerSpy = vi.spyOn(document, 'addEventListener');
    removeEventListenerSpy = vi.spyOn(document, 'removeEventListener');
  });

  afterEach(() => {
    manager.clear();
    vi.clearAllMocks();
  });

  describe('context creation', () => {
    it('should create a context', () => {
      const setup = vi.fn();
      manager.context('test-context', setup);
      
      expect(manager.hasContext('test-context')).toBe(true);
      expect(setup).toHaveBeenCalledTimes(1);
    });

    it('should throw error for invalid context name', () => {
      const setup = vi.fn();
      
      expect(() => manager.context('', setup)).toThrow('Context name must be a non-empty string');
      expect(() => manager.context(null as any, setup)).toThrow('Context name must be a non-empty string');
    });

    it('should call setup function with context', () => {
      const setup = vi.fn();
      manager.context('test-context', setup);
      
      expect(setup).toHaveBeenCalledWith(expect.objectContaining({
        name: 'test-context',
        on: expect.any(Function),
      }));
    });
  });

  describe('context stack management', () => {
    beforeEach(() => {
      manager.context('context1', () => {});
      manager.context('context2', () => {});
    });

    it('should push context to stack', () => {
      manager.push('context1');
      expect(manager.getContextStack()).toEqual(['context1']);
      
      manager.push('context2');
      expect(manager.getContextStack()).toEqual(['context1', 'context2']);
    });

    it('should throw error when pushing non-existent context', () => {
      expect(() => manager.push('non-existent')).toThrow("Context 'non-existent' does not exist");
    });

    it('should pop context from stack', () => {
      manager.push('context1');
      manager.push('context2');
      
      manager.pop();
      expect(manager.getContextStack()).toEqual(['context1']);
      
      manager.pop();
      expect(manager.getContextStack()).toEqual([]);
    });

    it('should throw error when popping from empty stack', () => {
      expect(() => manager.pop()).toThrow('Cannot pop from empty context stack');
    });

    it('should remove duplicates when pushing existing context', () => {
      manager.push('context1');
      manager.push('context2');
      manager.push('context1'); // Push again
      
      expect(manager.getContextStack()).toEqual(['context2', 'context1']);
    });

    it('should get context stack', () => {
      expect(manager.getContextStack()).toEqual([]);
      
      manager.push('context1');
      expect(manager.getContextStack()).toEqual(['context1']);
    });

    it('should check if context exists', () => {
      expect(manager.hasContext('context1')).toBe(true);
      expect(manager.hasContext('non-existent')).toBe(false);
    });
  });

  describe('clear functionality', () => {
    it('should clear all contexts and stack', () => {
      manager.context('context1', () => {});
      manager.context('context2', () => {});
      manager.push('context1');
      manager.push('context2');
      
      manager.clear();
      
      expect(manager.hasContext('context1')).toBe(false);
      expect(manager.hasContext('context2')).toBe(false);
      expect(manager.getContextStack()).toEqual([]);
    });
  });

  describe('keyboard event handling', () => {
    let mockEvent: KeyboardEvent;
    let handler: ReturnType<typeof vi.fn>;

    beforeEach(() => {
      handler = vi.fn();
      manager.context('test-context', (ctx) => {
        ctx.on('ctrl+k', handler);
      });
      manager.push('test-context');
      
      mockEvent = new KeyboardEvent('keydown', {
        key: 'k',
        ctrlKey: true,
        target: document.body,
      });
      
      // Mock preventDefault and stopPropagation
      mockEvent.preventDefault = vi.fn();
      mockEvent.stopPropagation = vi.fn();
    });

    it('should call handler for matching shortcut', () => {
      // Get the keydown handler from the manager
      const keydownHandler = (manager as any).keydownHandler;
      expect(keydownHandler).toBeDefined();
      
      keydownHandler(mockEvent);
      expect(handler).toHaveBeenCalledWith(mockEvent);
    });

    it('should prevent default and stop propagation', () => {
      const keydownHandler = (manager as any).keydownHandler;
      keydownHandler(mockEvent);
      expect(mockEvent.preventDefault).toHaveBeenCalled();
      expect(mockEvent.stopPropagation).toHaveBeenCalled();
    });

    it('should not call handler for non-matching shortcut', () => {
      const nonMatchingEvent = new KeyboardEvent('keydown', {
        key: 'j',
        ctrlKey: true,
        target: document.body,
      });
      
      const keydownHandler = (manager as any).keydownHandler;
      keydownHandler(nonMatchingEvent);
      
      expect(handler).toHaveBeenCalledTimes(0); // No calls for non-matching
    });

    it('should ignore input fields by default', () => {
      const input = document.createElement('input');
      const inputEvent = new KeyboardEvent('keydown', {
        key: 'k',
        ctrlKey: true,
        target: input,
      });
      
      const keydownHandler = (manager as any).keydownHandler;
      keydownHandler(inputEvent);
      
      expect(handler).toHaveBeenCalledTimes(0); // No calls for input fields
    });

    it('should allow shortcuts in input fields when allowInInputs is true', () => {
      const inputHandler = vi.fn();
      manager.context('input-context', (ctx) => {
        ctx.on('ctrl+k', inputHandler, { allowInInputs: true });
      });
      manager.push('input-context');
      
      const input = document.createElement('input');
      const inputEvent = new KeyboardEvent('keydown', {
        key: 'k',
        ctrlKey: true,
        target: input,
      });
      
      const keydownHandler = (manager as any).keydownHandler;
      keydownHandler(inputEvent);
      
      expect(inputHandler).toHaveBeenCalledWith(inputEvent);
    });

    it('should process contexts from top to bottom', () => {
      const handler1 = vi.fn();
      const handler2 = vi.fn();
      
      manager.context('context1', (ctx) => {
        ctx.on('ctrl+k', handler1);
      });
      manager.context('context2', (ctx) => {
        ctx.on('ctrl+k', handler2);
      });
      
      manager.push('context1');
      manager.push('context2');
      
      const event = new KeyboardEvent('keydown', {
        key: 'k',
        ctrlKey: true,
        target: document.body,
      });
      
      const keydownHandler = (manager as any).keydownHandler;
      keydownHandler(event);
      
      // context2 should be called (topmost), context1 should not
      expect(handler2).toHaveBeenCalledWith(event);
      expect(handler1).not.toHaveBeenCalled();
    });
  });

  describe('global listener setup', () => {
    it('should set up global keydown listener on creation', () => {
      // Clear previous calls
      addEventListenerSpy.mockClear();
      
      // Create a new manager
      const newManager = createShortcutManager();
      
      expect(addEventListenerSpy).toHaveBeenCalledWith(
        'keydown',
        expect.any(Function)
      );
      
      // Clean up
      newManager.clear();
    });
  });
});
