import { vi } from 'vitest';

Object.defineProperty(document, 'addEventListener', {
  value: vi.fn(),
  writable: true,
});

Object.defineProperty(document, 'removeEventListener', {
  value: vi.fn(),
  writable: true,
});

Object.defineProperty(HTMLElement.prototype, 'contentEditable', {
  value: 'false',
  writable: true,
});

global.KeyboardEvent = class MockKeyboardEvent extends Event {
  public readonly key: string;
  public readonly ctrlKey: boolean;
  public readonly altKey: boolean;
  public readonly shiftKey: boolean;
  public readonly metaKey: boolean;
  private _target: EventTarget | null;

  constructor(type: string, eventInitDict: KeyboardEventInit = {}) {
    super(type, eventInitDict);
    this.key = eventInitDict.key || '';
    this.ctrlKey = eventInitDict.ctrlKey || false;
    this.altKey = eventInitDict.altKey || false;
    this.shiftKey = eventInitDict.shiftKey || false;
    this.metaKey = eventInitDict.metaKey || false;
    this._target = eventInitDict.target || null;
  }

  get target(): EventTarget | null {
    return this._target;
  }

  set target(value: EventTarget | null) {
    this._target = value;
  }
} as any;
