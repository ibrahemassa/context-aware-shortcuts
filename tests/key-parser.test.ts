import { describe, it, expect } from 'vitest';
import { parseKeyCombo, matchesKeyCombo, shouldIgnoreInput } from '../src/key-parser';

describe('parseKeyCombo', () => {
  it('should parse simple key combinations', () => {
    expect(parseKeyCombo('k')).toEqual({
      key: 'k',
      modifiers: { ctrl: false, alt: false, shift: false, meta: false },
    });

    expect(parseKeyCombo('enter')).toEqual({
      key: 'enter',
      modifiers: { ctrl: false, alt: false, shift: false, meta: false },
    });
  });

  it('should parse modifier combinations', () => {
    expect(parseKeyCombo('ctrl+k')).toEqual({
      key: 'k',
      modifiers: { ctrl: true, alt: false, shift: false, meta: false },
    });

    expect(parseKeyCombo('ctrl+alt+shift+k')).toEqual({
      key: 'k',
      modifiers: { ctrl: true, alt: true, shift: true, meta: false },
    });

    expect(parseKeyCombo('meta+s')).toEqual({
      key: 's',
      modifiers: { ctrl: false, alt: false, shift: false, meta: true },
    });
  });

  it('should normalize key names', () => {
    expect(parseKeyCombo('control+k')).toEqual({
      key: 'k',
      modifiers: { ctrl: true, alt: false, shift: false, meta: false },
    });

    expect(parseKeyCombo('cmd+s')).toEqual({
      key: 's',
      modifiers: { ctrl: false, alt: false, shift: false, meta: true },
    });

    expect(parseKeyCombo('command+s')).toEqual({
      key: 's',
      modifiers: { ctrl: false, alt: false, shift: false, meta: true },
    });

    expect(parseKeyCombo('option+a')).toEqual({
      key: 'a',
      modifiers: { ctrl: false, alt: true, shift: false, meta: false },
    });

    expect(parseKeyCombo(' ')).toEqual({
      key: 'space',
      modifiers: { ctrl: false, alt: false, shift: false, meta: false },
    });

    expect(parseKeyCombo('spacebar')).toEqual({
      key: 'space',
      modifiers: { ctrl: false, alt: false, shift: false, meta: false },
    });

    expect(parseKeyCombo('ctrl+k+alt')).toEqual({
      key: 'k',
      modifiers: { ctrl: true, alt: true, shift: false, meta: false },
    });

    expect(parseKeyCombo('return')).toEqual({
      key: 'enter',
      modifiers: { ctrl: false, alt: false, shift: false, meta: false },
    });

    expect(parseKeyCombo('esc')).toEqual({
      key: 'escape',
      modifiers: { ctrl: false, alt: false, shift: false, meta: false },
    });
  });

  it('should handle case insensitive input', () => {
    expect(parseKeyCombo('CTRL+K')).toEqual({
      key: 'k',
      modifiers: { ctrl: true, alt: false, shift: false, meta: false },
    });

    expect(parseKeyCombo('Ctrl+Shift+K')).toEqual({
      key: 'k',
      modifiers: { ctrl: true, alt: false, shift: true, meta: false },
    });
  });

  it('should handle whitespace', () => {
    expect(parseKeyCombo(' ctrl + k ')).toEqual({
      key: 'k',
      modifiers: { ctrl: true, alt: false, shift: false, meta: false },
    });
  });

  it('should throw error for invalid input', () => {
    expect(() => parseKeyCombo('')).toThrow('Key combination must be a non-empty string');
    expect(() => parseKeyCombo('   ')).toThrow('Key combination cannot be empty');
    expect(() => parseKeyCombo('ctrl+')).toThrow('No main key found in combination');
    expect(() => parseKeyCombo('+')).toThrow('Key combination cannot be empty');
    expect(() => parseKeyCombo('ctrl+k+j')).toThrow('Multiple main keys found in combination');
  });
});

describe('matchesKeyCombo', () => {
  it('should match simple key combinations', () => {
    const event = new KeyboardEvent('keydown', { key: 'k' });
    const combo = parseKeyCombo('k');
    expect(matchesKeyCombo(event, combo)).toBe(true);
  });

  it('should match modifier combinations', () => {
    const event = new KeyboardEvent('keydown', { 
      key: 'k', 
      ctrlKey: true, 
      altKey: false, 
      shiftKey: false, 
      metaKey: false 
    });
    const combo = parseKeyCombo('ctrl+k');
    expect(matchesKeyCombo(event, combo)).toBe(true);
  });

  it('should not match when modifiers differ', () => {
    const event = new KeyboardEvent('keydown', { 
      key: 'k', 
      ctrlKey: false, 
      altKey: true, 
      shiftKey: false, 
      metaKey: false 
    });
    const combo = parseKeyCombo('ctrl+k');
    expect(matchesKeyCombo(event, combo)).toBe(false);
  });

  it('should not match when key differs', () => {
    const event = new KeyboardEvent('keydown', { 
      key: 'j', 
      ctrlKey: true, 
      altKey: false, 
      shiftKey: false, 
      metaKey: false 
    });
    const combo = parseKeyCombo('ctrl+k');
    expect(matchesKeyCombo(event, combo)).toBe(false);
  });

  it('should match complex combinations', () => {
    const event = new KeyboardEvent('keydown', { 
      key: 's', 
      ctrlKey: true, 
      altKey: true, 
      shiftKey: true, 
      metaKey: false 
    });
    const combo = parseKeyCombo('ctrl+alt+shift+s');
    expect(matchesKeyCombo(event, combo)).toBe(true);
  });
});

describe('shouldIgnoreInput', () => {
  it('should ignore input elements', () => {
    const input = document.createElement('input');
    const event = new KeyboardEvent('keydown', { target: input });
    expect(shouldIgnoreInput(event)).toBe(true);
  });

  it('should ignore textarea elements', () => {
    const textarea = document.createElement('textarea');
    const event = new KeyboardEvent('keydown', { target: textarea });
    expect(shouldIgnoreInput(event)).toBe(true);
  });

  it('should ignore contentEditable elements', () => {
    const div = document.createElement('div');
    div.contentEditable = 'true';
    const event = new KeyboardEvent('keydown', { target: div });
    expect(shouldIgnoreInput(event)).toBe(true);
  });

  it('should not ignore regular elements', () => {
    const div = document.createElement('div');
    const event = new KeyboardEvent('keydown', { target: div });
    expect(shouldIgnoreInput(event)).toBe(false);
  });

  it('should handle null target', () => {
    const event = new KeyboardEvent('keydown', { target: null });
    expect(shouldIgnoreInput(event)).toBe(false);
  });
});
