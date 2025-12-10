# Bug Fixes Documentation

## Overview
This document outlines the bugs found in the Nuxt task management application and how they were resolved.

---

## Bug #1: Component Import Case Mismatch

### Issue Found
**Location:** `pages/index.vue` (line 11)

**Problem:** The component was imported with incorrect casing:
```javascript
import Tasklist from '~/components/TaskList.vue'  // Wrong: 'Tasklist'
```

The template used `<TaskList />` but the import used `Tasklist` (lowercase 'l'), causing a component My Solution failure.

### My Solution
Fixed the import to match the actual component name:
```javascript
import TaskList from '~/components/TaskList.vue'  // Correct: 'TaskList'
```

**Impact:** Component now loads and renders correctly.

---

## Bug #2: API Endpoint Typo

### Issue Found
**Location:** `components/TaskList.vue` (line 21)

**Problem:** The API endpoint was misspelled:
```javascript
const res = await $fetch('/api/taks')  // Wrong: 'taks'
```

This caused a 404 error as the actual endpoint is `/api/tasks`.

### My Solution
Corrected the endpoint URL:
```javascript
const res = await $fetch('/api/tasks')  // Correct: 'tasks'
```

**Impact:** Tasks now load successfully from the server.

---

## Bug #3: Mark Task Endpoint Does Nothing

### Issue Found
**Location:** `server/api/mark.post.ts` (line 4)

**Problem:** The endpoint returned a success response without actually updating any task state:
```javascript
export default defineEventHandler(async (event) => {
  // Bug: does nothing
  return { ok: true }
})
```

Additionally, the architecture had no shared state; `tasks.get.ts` returned hardcoded data with no way to persist changes.

### My Solution
Implemented a complete state management solution:

#### 1. Created Shared State File
**New File:** `server/utils/tasks.ts`
```javascript
export const tasks = [
    { id: 1, title: 'Fix bug', done: false },
    { id: 2, title: 'Write code', done: false }
]
```

#### 2. Updated GET Endpoint
**File:** `server/api/tasks.get.ts`
- Imported shared tasks array
- Returns the shared state instead of hardcoded data

```javascript
import { tasks } from "../utils/tasks"

export default defineEventHandler(() => {
  return tasks
})
```

#### 3. Implemented POST Endpoint Logic
**File:** `server/api/mark.post.ts`
- Imported shared tasks array and `readBody` utility
- Read request body to get task ID
- Find task by ID and update its `done` status
- Return appropriate success/error response

```javascript
import { tasks } from "../utils/tasks"
import { readBody } from "h3"

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const task = tasks.find(t => t.id === body.id)
  
  if (task) {
    task.done = true
    return { ok: true, task }
  }
  
  return { ok: false, error: 'Task not found' }
})
```

**Impact:** Tasks can now be marked as done and state persists across requests (until server restart).

---

## Improvements Made

### 1. **Proper Error Handling**
Added error handling in `mark.post.ts` to return appropriate error messages when a task is not found.

### 2. **Response Enhancement**
The mark endpoint now returns the updated task object in the response, allowing for potential UI optimizations.

### 3. **Centralized State Management**
Created a dedicated utilities folder for shared server-side state, following Nuxt 3 best practices.

### 4. **Type Safety**
Added proper imports from the `h3` package to ensure TypeScript type checking works correctly.

---

## Testing Checklist

- Tasks load on page mount
- "Reload" button fetches fresh task data
- "Mark Done" button updates task status
- Updated status persists when reloading tasks
- No console errors or 404s

---

## Summary

All three intentional bugs have been successfully identified and resolved. The application now functions as expected with proper component imports, correct API endpoints and working task state management.
