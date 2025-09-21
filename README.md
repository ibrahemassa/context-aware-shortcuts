# Context-Aware Shortcuts

A powerful, context-based keyboard shortcut manager for web applications. Manage keyboard shortcuts with a stack-based context system that allows for nested, hierarchical shortcut handling.

## Features

- 🎯 **Context-based**: Organize shortcuts into named contexts
- 📚 **Stack management**: Push/pop contexts for hierarchical shortcut handling
- 🔧 **Flexible key combinations**: Support for complex key combinations with modifiers
- 🚫 **Smart input handling**: Automatically ignore shortcuts in input fields (configurable)
- 🌳 **Tree-shakeable**: ESM and CommonJS builds with full tree-shaking support
- 📝 **TypeScript**: Full TypeScript support with comprehensive type definitions
- 🧪 **Well tested**: 100% test coverage with comprehensive test suite

## Installation

```bash
npm install context-aware-shortcuts
```

## Quick Start

```typescript
import { createShortcutManager } from 'context-aware-shortcuts';

// Create a shortcut manager
const shortcuts = createShortcutManager();

// Define a context with shortcuts
shortcuts.context('editor', (ctx) => {
  ctx.on('ctrl+s', (event) => {
    event.preventDefault();
    console.log('Save document');
  });
  
  ctx.on('ctrl+z', (event) => {
    event.preventDefault();
    console.log('Undo');
  });
});

// Activate the context
shortcuts.push('editor');
```

## API Reference

### `createShortcutManager()`

Creates a new shortcut manager instance.

```typescript
const shortcuts = createShortcutManager();
```

### `shortcuts.context(name, setup)`

Creates a new context for keyboard shortcuts.

- `name` (string): The name of the context
- `setup` (function): Function that receives a context object to register shortcuts

```typescript
shortcuts.context('modal', (ctx) => {
  ctx.on('escape', () => closeModal());
  ctx.on('ctrl+enter', () => submitForm());
});
```

### `ctx.on(keyCombo, handler, options?)`

Registers a keyboard shortcut within a context.

- `keyCombo` (string): Key combination (e.g., 'ctrl+k', 'shift+?', 'alt+enter')
- `handler` (function): Function to call when the shortcut is triggered
- `options` (object, optional): Configuration options

```typescript
ctx.on('ctrl+k', (event) => {
  console.log('Command palette opened');
}, {
  allowInInputs: true // Allow this shortcut in input fields
});
```

### `shortcuts.push(name)`

Pushes a context onto the active context stack. The most recently pushed context takes precedence.

```typescript
shortcuts.push('editor');
shortcuts.push('modal'); // This context will handle shortcuts first
```

### `shortcuts.pop()`

Pops the topmost context from the active context stack.

```typescript
shortcuts.pop(); // Remove the topmost context
```

### `shortcuts.clear()`

Clears all contexts and resets the manager.

```typescript
shortcuts.clear();
```

### `shortcuts.getContextStack()`

Returns the current context stack as an array.

```typescript
const stack = shortcuts.getContextStack(); // ['global', 'editor', 'modal']
```

### `shortcuts.hasContext(name)`

Checks if a context exists.

```typescript
if (shortcuts.hasContext('editor')) {
  // Context exists
}
```

## Key Combination Format

The library supports flexible key combination syntax:

### Basic Keys
- `a`, `b`, `c` - Letter keys
- `1`, `2`, `3` - Number keys
- `space`, `enter`, `escape` - Special keys
- `f1`, `f2`, `f12` - Function keys
- `arrowup`, `arrowdown`, `arrowleft`, `arrowright` - Arrow keys

### Modifiers
- `ctrl` or `control` - Control key
- `alt` or `option` - Alt/Option key
- `shift` - Shift key
- `meta` or `cmd` or `command` - Meta/Command key

### Examples
```typescript
ctx.on('ctrl+s', handler);           // Ctrl+S
ctx.on('ctrl+shift+s', handler);     // Ctrl+Shift+S
ctx.on('alt+enter', handler);        // Alt+Enter
ctx.on('meta+k', handler);           // Cmd+K (Mac) or Win+K (Windows)
ctx.on('shift+?', handler);          // Shift+?
ctx.on('escape', handler);           // Escape key
ctx.on('f1', handler);               // F1 key
```

## Advanced Usage

### Nested Contexts

```typescript
// Global shortcuts
shortcuts.context('global', (ctx) => {
  ctx.on('ctrl+?', () => showHelp());
  ctx.on('ctrl+shift+p', () => openCommandPalette());
});

// Editor context
shortcuts.context('editor', (ctx) => {
  ctx.on('ctrl+s', () => saveDocument());
  ctx.on('ctrl+z', () => undo());
  ctx.on('ctrl+y', () => redo());
});

// Modal context (takes precedence when active)
shortcuts.context('modal', (ctx) => {
  ctx.on('escape', () => closeModal());
  ctx.on('ctrl+enter', () => submitForm());
});

// Usage
shortcuts.push('global');     // Global shortcuts active
shortcuts.push('editor');     // Editor shortcuts take precedence
shortcuts.push('modal');      // Modal shortcuts take precedence

// When modal is closed
shortcuts.pop();              // Back to editor shortcuts
```

### Input Field Handling

By default, shortcuts are ignored when focus is in input fields, textareas, or contentEditable elements:

```typescript
// This shortcut will be ignored in input fields
ctx.on('ctrl+k', handler);

// This shortcut will work even in input fields
ctx.on('ctrl+k', handler, { allowInInputs: true });
```

### Dynamic Context Management

```typescript
// Create contexts dynamically
function createEditorContext(editorId: string) {
  shortcuts.context(`editor-${editorId}`, (ctx) => {
    ctx.on('ctrl+s', () => saveEditor(editorId));
    ctx.on('ctrl+w', () => closeEditor(editorId));
  });
}

// Switch between different editor instances
function switchToEditor(editorId: string) {
  shortcuts.push(`editor-${editorId}`);
}
```

## TypeScript Support

The library is written in TypeScript and provides comprehensive type definitions:

```typescript
import { 
  createShortcutManager, 
  type ShortcutManager, 
  type Context, 
  type ShortcutHandler,
  type ShortcutOptions 
} from 'context-aware-shortcuts';

const shortcuts: ShortcutManager = createShortcutManager();

const handler: ShortcutHandler = (event: KeyboardEvent) => {
  console.log('Shortcut triggered');
};

const options: ShortcutOptions = {
  allowInInputs: false
};
```

## Browser Support

- Modern browsers with ES2020 support
- Node.js 16+ (for testing and build tools)

## Development

```bash
# Install dependencies
npm install

# Run tests
npm test

# Run tests with coverage
npm run test:coverage

# Run linter
npm run lint

# Build package
npm run build

# Development mode with watch
npm run dev
```

## License

MIT License - see [LICENSE](LICENSE) file for details.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
