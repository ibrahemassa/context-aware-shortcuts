import type { ParsedKeyCombo } from './types';

function normalizeKey(key: string): string {
  const keyMap: Record<string, string> = {
    'control': 'ctrl',
    'cmd': 'meta',
    'command': 'meta',
    'windows': 'meta',
    'win': 'meta',
    'option': 'alt',
    'left': 'arrowleft',
    'right': 'arrowright',
    'up': 'arrowup',
    'down': 'arrowdown',
    ' ': 'space',
    'spacebar': 'space',
    'return': 'enter',
    'esc': 'escape',
    'del': 'delete',
    'backspace': 'backspace',
    'tab': 'tab',
    'capslock': 'capslock',
    'numlock': 'numlock',
    'scrolllock': 'scrolllock',
    'pause': 'pause',
    'break': 'pause',
    'insert': 'insert',
    'home': 'home',
    'end': 'end',
    'pageup': 'pageup',
    'pagedown': 'pagedown',
    'f1': 'f1',
    'f2': 'f2',
    'f3': 'f3',
    'f4': 'f4',
    'f5': 'f5',
    'f6': 'f6',
    'f7': 'f7',
    'f8': 'f8',
    'f9': 'f9',
    'f10': 'f10',
    'f11': 'f11',
    'f12': 'f12',
  };

  const normalized = key.toLowerCase().trim();
  return keyMap[normalized] || normalized;
}

export function parseKeyCombo(keyCombo: string): ParsedKeyCombo {
  if (!keyCombo || typeof keyCombo !== 'string') {
    throw new Error('Key combination must be a non-empty string');
  }

  if (keyCombo === ' ') {
    return {
      key: 'space',
      modifiers: { ctrl: false, alt: false, shift: false, meta: false },
    };
  }

  const trimmed = keyCombo.trim();

  const parts = trimmed
    .toLowerCase()
    .split('+')
    .map(part => part.trim())
    .filter(part => part.length > 0);

  if (parts.length === 0) {
    throw new Error('Key combination cannot be empty');
  }

  const modifiers = {
    ctrl: false,
    alt: false,
    shift: false,
    meta: false,
  };

  let mainKey = '';

  for (const part of parts) {
    const normalized = normalizeKey(part);
    
    if (normalized === 'ctrl') {
      modifiers.ctrl = true;
    } else if (normalized === 'alt') {
      modifiers.alt = true;
    } else if (normalized === 'shift') {
      modifiers.shift = true;
    } else if (normalized === 'meta') {
      modifiers.meta = true;
    } else {
      if (mainKey) {
        throw new Error(`Multiple main keys found in combination: ${keyCombo}`);
      }
      mainKey = normalized;
    }
  }

  if (!mainKey) {
    throw new Error(`No main key found in combination: ${keyCombo}`);
  }

  return {
    key: mainKey,
    modifiers,
  };
}

export function matchesKeyCombo(event: KeyboardEvent, combo: ParsedKeyCombo): boolean {
  const eventKey = normalizeKey(event.key);
  
  if (eventKey !== combo.key) {
    return false;
  }

  return (
    event.ctrlKey === combo.modifiers.ctrl &&
    event.altKey === combo.modifiers.alt &&
    event.shiftKey === combo.modifiers.shift &&
    event.metaKey === combo.modifiers.meta
  );
}

export function shouldIgnoreInput(event: KeyboardEvent): boolean {
  const target = event.target as HTMLElement;
  
  if (!target) {
    return false;
  }

  const tagName = target.tagName.toLowerCase();
  const isInput = tagName === 'input' || tagName === 'textarea';
  const isContentEditable = target.contentEditable === 'true';
  
  return isInput || isContentEditable;
}

export type { ParsedKeyCombo } from './types';
