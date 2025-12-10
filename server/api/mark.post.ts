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
