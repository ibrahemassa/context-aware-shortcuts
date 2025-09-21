import { describe, it, expect, vi } from 'vitest';
import { ContextImpl } from '../src/context';

describe('ContextImpl', () => {
  it('should create a context with a name', () => {
    const context = new ContextImpl('test-context');
    expect(context.name).toBe('test-context');
    expect(context.shortcuts.size).toBe(0);
  });

  it('should register shortcuts', () => {
    const context = new ContextImpl('test-context');
    const handler = vi.fn();
    
    context.on('ctrl+k', handler);
    
    expect(context.shortcuts.size).toBe(1);
    expect(context.shortcuts.has('ctrl+k')).toBe(true);
  });

  it('should register shortcuts with options', () => {
    const context = new ContextImpl('test-context');
    const handler = vi.fn();
    
    context.on('ctrl+k', handler, { allowInInputs: true });
    
    const shortcut = context.shortcuts.get('ctrl+k');
    expect(shortcut).toBeDefined();
    expect(shortcut?.options.allowInInputs).toBe(true);
  });

  it('should use default options when not provided', () => {
    const context = new ContextImpl('test-context');
    const handler = vi.fn();
    
    context.on('ctrl+k', handler);
    
    const shortcut = context.shortcuts.get('ctrl+k');
    expect(shortcut?.options.allowInInputs).toBe(false);
  });

  it('should find matching shortcuts', () => {
    const context = new ContextImpl('test-context');
    const handler = vi.fn();
    
    context.on('ctrl+k', handler);
    
    const found = context.findMatchingShortcut('ctrl+k');
    expect(found).toBeDefined();
    expect(found?.handler).toBe(handler);
  });

  it('should return undefined for non-matching shortcuts', () => {
    const context = new ContextImpl('test-context');
    const handler = vi.fn();
    
    context.on('ctrl+k', handler);
    
    const found = context.findMatchingShortcut('ctrl+j');
    expect(found).toBeUndefined();
  });

  it('should get all shortcuts', () => {
    const context = new ContextImpl('test-context');
    const handler1 = vi.fn();
    const handler2 = vi.fn();
    
    context.on('ctrl+k', handler1);
    context.on('ctrl+j', handler2);
    
    const shortcuts = context.getAllShortcuts();
    expect(shortcuts).toHaveLength(2);
  });

  it('should remove shortcuts', () => {
    const context = new ContextImpl('test-context');
    const handler = vi.fn();
    
    context.on('ctrl+k', handler);
    expect(context.shortcuts.size).toBe(1);
    
    const removed = context.remove('ctrl+k');
    expect(removed).toBe(true);
    expect(context.shortcuts.size).toBe(0);
  });

  it('should return false when removing non-existent shortcut', () => {
    const context = new ContextImpl('test-context');
    
    const removed = context.remove('ctrl+k');
    expect(removed).toBe(false);
  });

  it('should clear all shortcuts', () => {
    const context = new ContextImpl('test-context');
    const handler1 = vi.fn();
    const handler2 = vi.fn();
    
    context.on('ctrl+k', handler1);
    context.on('ctrl+j', handler2);
    expect(context.shortcuts.size).toBe(2);
    
    context.clear();
    expect(context.shortcuts.size).toBe(0);
  });

  it('should check if context is empty', () => {
    const context = new ContextImpl('test-context');
    expect(context.isEmpty()).toBe(true);
    
    const handler = vi.fn();
    context.on('ctrl+k', handler);
    expect(context.isEmpty()).toBe(false);
    
    context.clear();
    expect(context.isEmpty()).toBe(true);
  });
});
