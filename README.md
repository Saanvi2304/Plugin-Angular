# Angular Chatbot Plugin: Full Integration Guide

## 0. Initial Setup & Library Generation

### Creating the Library from Scratch

If you're starting fresh, use Angular CLI to generate the library:

```bash
# Generate a new Angular library
ng generate library chatbot-plugin

# Or using the shorthand
ng g library chatbot-plugin
```

This creates:
```
your-workspace/
├── projects/
│   └── chatbot-plugin/
│       ├── src/
│       │   ├── lib/
│       │   │   └── chatbot-plugin.ts        ← Your component code goes here
│       │   └── public-api.ts                ← Export entry point
│       ├── ng-package.json
│       └── package.json
└── angular.json
```

### Project Structure

After adding the chatbot code, your structure should look like:

```
projects/chatbot-plugin/
├── src/
│   ├── lib/
│   │   └── chatbot-plugin.ts     ← Main component file (ChatbotComponent + ChatbotService)
│   └── public-api.ts              ← Exports for consumers
├── ng-package.json
├── package.json
└── README.md
```

### Where to Put the Code

1. **Replace** the auto-generated code in `projects/chatbot-plugin/src/lib/chatbot-plugin.ts` with your chatbot component code
2. The file should contain:
   - `ChatbotComponent` - The main UI component
   - `ChatbotService` - The service to open the chatbot dialog
   - All imports and types

### Quick Start Commands

```bash

# 1. Generate the library
ng generate library chatbot-plugin

# 2. Install dependencies
npm install @angular/cdk

# 3. Add your chatbot code to projects/chatbot-plugin/src/lib/chatbot-plugin.ts

# 4. Build the library
ng build chatbot-plugin

# 5. Use it in your app (see section 6)
```

---

## 1. Library Core & Public API

To make a library work, the `public-api.ts` must act as the "door" to your code. If a file isn't listed here, the main app can't use it.

**Step 1: Update `projects/chatbot-plugin/src/public-api.ts**`

```typescript
/*
 * Public API Surface of chatbot-plugin
 */
export * from './lib/chatbot-plugin';
```

---

## 2. Technical Prerequisites

The library is designed to be lean. You only need the **Angular CDK** (for the premium popup/overlay) and **Tailwind CSS** (for the UI).

**Terminal Command:**

```bash
npm install @angular/cdk
```

---

## 3. API Integration

The chatbot comes with **test code enabled by default** for development. To integrate with your real backend API, follow these steps:

### Step 1: Locate the Component File

Open `projects/chatbot-plugin/src/lib/chatbot-plugin.ts`

### Step 2: Remove Test Code

Find the `sendMessage()` method and **remove the entire testing block**:

```typescript
async sendMessage() {
  const text = this.userInput.trim();
  if (!text) return;

  this.messages.update(m => [...m, { role: 'user', content: text }]);
  this.userInput = '';
  this.isLoading.set(true);

  const botIndex = this.messages().length;
  this.messages.update(m => [...m, { role: 'bot', content: '' }]);

  // ===== DELETE THIS ENTIRE BLOCK =====
  // ===== TESTING ONLY - Remove this block when integrating =====
  const response = 'Processing. I am analyzing the policy documents...';
  let i = 0;
  const interval = setInterval(() => {
    this.messages.update(m => {
      m[botIndex].content += response[i];
      return [...m];
    });
    i++;
    if (i >= response.length) {
      clearInterval(interval);
      this.isLoading.set(false);
    }
  }, 18);
  // ===== END TESTING BLOCK =====
}
```

### Step 3: Uncomment the Real API Call

Replace the deleted test code with:

```typescript
async sendMessage() {
  const text = this.userInput.trim();
  if (!text) return;

  this.messages.update(m => [...m, { role: 'user', content: text }]);
  this.userInput = '';
  this.isLoading.set(true);

  const botIndex = this.messages().length;
  this.messages.update(m => [...m, { role: 'bot', content: '' }]);

  // ===== UNCOMMENT THIS LINE =====
  await this.handleStreamingResponse(text, botIndex);
}
```

### Step 4: Update API Endpoints (Optional)

If your backend uses different endpoint URLs, update them in the component:

**For Streaming API:**
```typescript
// Find this in handleStreamingResponse()
const response = await fetch('/api/chat/stream', {  // Change this URL
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    message: message,
    sessionid: this.sessionId
  })
});
```

**For Regular API (Fallback):**
```typescript
// Find this in handleRegularResponse()
const response = await fetch('/api/chat', {  // Change this URL
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    message: message,
    sessionid: this.sessionId
  })
});
```

## 4. Configuration (The "Connection" Phase)

Before building, you must tell TypeScript where to find your library and tell Tailwind where to find your styles.

### A. Update `tsconfig.json` (Root Folder)

Add these paths so your editor and the compiler recognize `@chatbot-plugin`.

```json
"compilerOptions": {
  "paths": {
    "chatbot-plugin": [
      "./dist/chatbot-plugin",
      "./projects/chatbot-plugin/src/public-api.ts"
    ]
  }
}
```

---

## 5. Deployment & Execution


**Build the Library:**

```bash
ng build chatbot-plugin
```

**Start the Host App:**

```bash
ng serve
```

---

## 6. How to Use in Your App

In your existing codebase (e.g., `src/app/app.ts`), the integration is now a simple service call. No CSS or HTML boilerplate is required in the host app.

```typescript
import { Component, inject } from '@angular/core';
import { ChatbotService } from 'chatbot-plugin'; // Works because of tsconfig paths

@Component({
  selector: 'app-root',
  standalone: true,
  template: `
    <div class="p-10">
      <button (click)="chatbot.open()">Open Policy Bot</button>
    </div>
  `,
})
export class App {
  public chatbot = inject(ChatbotService);
}
```

---"# Plugin-Angular" 
