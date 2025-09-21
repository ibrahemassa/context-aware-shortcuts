import { describe, it, expect } from 'vitest';
import { createShortcutManager } from '../src/factory';

describe('createShortcutManager', () => {
  it('should create a shortcut manager instance', () => {
    const manager = createShortcutManager();
    
    expect(manager).toBeDefined();
    expect(typeof manager.context).toBe('function');
    expect(typeof manager.push).toBe('function');
    expect(typeof manager.pop).toBe('function');
    expect(typeof manager.clear).toBe('function');
    expect(typeof manager.getContextStack).toBe('function');
    expect(typeof manager.hasContext).toBe('function');
  });

  it('should create independent instances', () => {
    const manager1 = createShortcutManager();
    const manager2 = createShortcutManager();
    
    manager1.context('test', () => {});
    manager2.context('test', () => {});
    
    expect(manager1.hasContext('test')).toBe(true);
    expect(manager2.hasContext('test')).toBe(true);
    
    manager1.clear();
    
    expect(manager1.hasContext('test')).toBe(false);
    expect(manager2.hasContext('test')).toBe(true);
  });
});
