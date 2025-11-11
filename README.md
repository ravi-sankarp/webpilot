# WebPilot

A lightweight, Cypress-style automation library that runs directly in the browser — no runners, no frameworks, no dependencies.

## Features

- **Browser-native**: Runs directly in any modern browser
- **Zero dependencies**: Pure JavaScript/TypeScript with no external dependencies
- **Cypress-inspired API**: Familiar syntax for web automation
- **Promise-based**: Modern async/await support
- **Framework agnostic**: Works with React, Vue, Angular, or vanilla JavaScript
- **Router integration**: Built-in support for SPA navigation
- **Element waiting**: Automatic waiting for elements to appear
- **Type-safe**: Full TypeScript support

## Installation

### Via npm
```bash
npm install webpilot
```

## Quick Start

```javascript
import { webpilot } from 'webpilot'

// Configure (optional)
webpilot.config({
  log: true,
  timeout: 10000
})

// Basic usage
await webpilot.get('#username').type('john@example.com')
await webpilot.get('#password').type('secret123')
await webpilot.get('#login-btn').click()

// Navigation
await webpilot.navigate('/dashboard')

// Element selection and actions
await webpilot.get('.user-menu').click()
await webpilot.contains('Logout').click()
```

## API Reference

### Configuration

```javascript
webpilot.config({
  log: boolean,           // Enable/disable logging (default: false)
  timeout: number,        // Global timeout in ms (default: 10000)
  defaultWait: number,    // Default wait time between actions (default: 100)
  errorHandler: Function  // Custom error handler
})
```

### Element Selection

#### `get(selector, timeout?)`
Select a single element by CSS selector.

```javascript
// Wait for element to appear
webpilot.get('#my-button')

// With custom timeout
webpilot.get('.dropdown', 5000)
```

#### `getAll(selectors, timeout?)`
Select multiple elements by CSS selectors.

```javascript
webpilot.getAll(['.item', '.card'])
```

#### `contains(text, tagName?, exact?)`
Find element by text content.

```javascript
// Find any element containing "Submit"
webpilot.contains('Submit')

// Find button containing "Save"
webpilot.contains('Save', 'button')

// Exact text match
webpilot.contains('Exact Text', null, true)
```

### Actions

#### `type(text, options?)`
Type text into input/textarea elements.

```javascript
await webpilot.get('#email').type('user@example.com')

// Options
await webpilot.get('#bio').type('About me...', {
  clearFirst: false  // Don't clear existing text
})
```

#### `click(options?)`
Click the current element.

```javascript
await webpilot.get('#submit-btn').click()

// Double click
await webpilot.get('.item').click({ doubleClick: true })
```

#### `select(value)`
Select dropdown option by value.

```javascript
await webpilot.get('#country').select('US')

// Or select by selector and value
await webpilot.select('#country', 'US')
```

#### `check()`
Check a checkbox or radio button.

```javascript
await webpilot.get('#agree-terms').check()

// Or by selector
await webpilot.check('#agree-terms')
```

#### `uncheck()`
Uncheck a checkbox.

```javascript
await webpilot.get('#newsletter').uncheck()
```

#### `trigger(key, options?)`
Trigger keyboard events.

```javascript
await webpilot.get('#search').trigger('Enter')

// With modifiers
await webpilot.get('#input').trigger('a', { ctrlKey: true }) // Ctrl+A
```

### Navigation

#### `navigate(path, options?)`
Navigate to a path (integrates with Vue Router, React Router, etc.).

```javascript
await webpilot.navigate('/users')
await webpilot.navigate('/products/123')

// Options
await webpilot.navigate('/dashboard', {
  waitForLoad: false  // Don't wait for page load
})
```

#### `visit(url, options?)`
Alias for `navigate()`.

```javascript
await webpilot.visit('/home')
```

### Timing

#### `wait(ms)`
Wait for specified milliseconds.

```javascript
await webpilot.wait(1000)  // Wait 1 second
```

#### `sleep(ms)`
Alias for `wait()`.

```javascript
await webpilot.sleep(500)
```

### Utilities

#### `getCurrentElement()`
Get the currently selected element.

```javascript
const element = await webpilot.getCurrentElement()
console.log(element?.tagName)
```

#### `getCurrentElements()`
Get all currently selected elements.

```javascript
const elements = await webpilot.getCurrentElements()
console.log(`Found ${elements.length} elements`)
```

#### `then(onfulfilled, onrejected)`
Promise-style chaining.

```javascript
webpilot.get('#button').click().then(() => {
  console.log('Click completed')
})
```

#### `extend(name, fn)`
Add custom commands.

```javascript
webpilot.extend('login', async function(username, password) {
  await this.get('#username').type(username)
  await this.get('#password').type(password)
  await this.get('#login').click()
})

// Usage
await webpilot.login('user', 'pass')
```

## Advanced Usage

### Router Integration

WebPilot automatically detects and integrates with popular routers:

```javascript
// Vue Router
import { createRouter } from 'vue-router'
const router = createRouter({ /* config */ })
webpilot.config({ router })

// React Router
// WebPilot auto-detects React Router from window.history

// Manual router adapter
webpilot.config({
  router: {
    navigate: (path) => window.location.href = path,
    getCurrentPath: () => window.location.pathname
  }
})
```

### Error Handling

```javascript
webpilot.config({
  errorHandler: (error) => {
    console.error('WebPilot error:', error)
    // Send to error tracking service
  }
})

// Or handle per operation
try {
  await webpilot.get('#missing-element').click()
} catch (error) {
  console.log('Element not found:', error.message)
}
```

### Custom Commands

```javascript
// Add reusable automation sequences
webpilot.extend('fillForm', async function(data) {
  await this.get('#name').type(data.name)
  await this.get('#email').type(data.email)
  await this.get('#submit').click()
})

webpilot.extend('waitForLoading', async function() {
  await this.get('.loading-spinner').wait(100)
  await this.get('.loading-spinner').should('not.exist')
})

// Usage
await webpilot.fillForm({
  name: 'John Doe',
  email: 'john@example.com'
})
```

### Element Waiting

WebPilot automatically waits for elements, but you can customize timeouts:

```javascript
// Global timeout
webpilot.config({ timeout: 15000 })

// Per operation timeout
await webpilot.get('.slow-element', 30000)
```

## Framework Integration

> **Note**: WebPilot has been primarily tested with Vue 3 applications. While it should work with other frameworks, comprehensive testing across different frameworks is ongoing.

### Vue 3

```javascript
import { webpilot } from 'webpilot'
import { onMounted } from 'vue'

export default {
  setup() {
    const automateLogin = async () => {
      await webpilot.get('#email').type('user@example.com')
      await webpilot.get('#password').type('password')
      await webpilot.get('#login').click()
    }

    return { automateLogin }
  }
}
```

### Vanilla JavaScript

```html
<!DOCTYPE html>
<html>
<head>
  <script src="https://cdn.jsdelivr.net/npm/webpilot/dist/index.js"></script>
</head>
<body>
  <input id="search" placeholder="Search...">
  <button id="search-btn">Search</button>

  <script>
    async function performSearch() {
      await webpilot.get('#search').type('webpilot')
      await webpilot.get('#search-btn').click()
    }

    document.getElementById('search-btn').addEventListener('click', performSearch)
  </script>
</body>
</html>
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for development setup and contribution guidelines.

## License

MIT License - see [LICENSE](LICENSE) file for details.
