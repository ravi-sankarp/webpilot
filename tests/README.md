# WebPilot Tests

This directory contains the test setup for WebPilot, including a sample Vue 3 application with built-in automation.

## Setup

### 1. Build the WebPilot Library

First, build the WebPilot library from the root of the project:

```bash
# From the root of the project
npm install
npm run build
```

### 2. Install Vue Test App Dependencies

```bash
# Navigate to the test app
cd tests/vue-app
npm install
```

### 3. Run the Vue Test App

```bash
# From tests/vue-app
npm run dev
```

This will start the Vue app at `http://localhost:3000`

### 4. Test the Automation

1. Open `http://localhost:3000` in your browser
2. Navigate to the **Form** page
3. Click the **"🚀 Start Automation"** button at the top
4. Watch WebPilot automatically fill out the entire form and submit it!

## Test Structure

```
tests/
├── vue-app/              # Sample Vue 3 application
│   ├── src/
│   │   ├── views/
│   │   │   ├── HomeView.vue      # Home page
│   │   │   ├── FormView.vue      # Form page with built-in automation
│   │   │   └── SuccessView.vue   # Success page after submission
│   │   ├── App.vue               # Main app component
│   │   └── main.ts               # App entry point
│   ├── index.html
│   ├── package.json
│   └── vite.config.ts
└── README.md            # This file
```

## What Gets Automated

The automation performs the following actions:

1. ✅ Fill in the first name field: "John"
2. ✅ Fill in the last name field: "Doe"
3. ✅ Fill in the email field: "john.doe@example.com"
4. ✅ Fill in the phone number field: "+1 (555) 123-4567"
5. ✅ Select country: "United States"
6. ✅ Fill in the bio textarea with a test message
7. ✅ Check the newsletter checkbox
8. ✅ Check the terms and conditions checkbox
9. ✅ Submit the form
10. ✅ Navigate to success page

## Features

- **Built-in Automation**: Click one button to see WebPilot in action
- **Real-time Logs**: Watch each step as it happens in the automation panel
- **Vue 3 Integration**: Demonstrates WebPilot's Vue Router support
- **Reactive Forms**: All form fields use Vue's reactivity system
- **Beautiful UI**: Modern, gradient design with smooth animations

## Debugging

- Real-time logs appear in the dark automation panel
- Check the browser console for detailed WebPilot logs
- All form fields are properly labeled with IDs for easy selection
- Form validation is handled by Vue 3's reactivity system

## How It Works

The Form page imports WebPilot dynamically:

```typescript
const { webpilot } = await import('../../../../../dist/index.js')
```

It configures WebPilot with the Vue Router instance and executes the automation sequence:

```typescript
webpilot.config({ router, log: true })
await webpilot.get('#firstName')
await webpilot.type('John')
// ... more automation steps
```

All DOM events are properly simulated (input, change, click, etc.) and Vue's reactivity system picks them up automatically.
