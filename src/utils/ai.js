// The AI assistant's replies (rule-based, no external service).
import { addDays, toISODate } from './dates.js';
import { createTaskBreakdown, getRecommendationReason, getRecommendedTask } from './tasks.js';

// Builds the assistant's reply to `text`.
// In script.js this function also showed toasts and changed tasks directly. Now it only
// returns what should happen, and the AI page does it:
//   reply      text to show in the chat
//   toast      (optional) toast message to show
//   breakdown  (optional) { taskId, steps } to save as that task's steps
export function generateAIResponse(text, tasks) {
  const query = text.toLowerCase();
  const pending = tasks.filter((task) => !task.completed);
  const tomorrow = toISODate(addDays(new Date(), 1));
  const tomorrowTasks = pending.filter((task) => task.dueDate === tomorrow);
  const recommended = getRecommendedTask(tasks);

  if (query.includes('due tomorrow')) {
    if (!tomorrowTasks.length) return { reply: 'No assignments are due tomorrow. You can use that space to get ahead.' };
    return { reply: `Due tomorrow:\n${tomorrowTasks.map((task) => `- ${task.title} (${task.subject}, ${task.priority})`).join('\n')}` };
  }

  if (query.includes('highest priority') || query.includes('complete first') || query.includes('work on next')) {
    if (!recommended) return { reply: 'Everything is complete. No priority task is waiting right now.' };
    return { reply: `Start with ${recommended.title}.\nReason: ${getRecommendationReason(recommended)}` };
  }

  if (query.includes('how many') && query.includes('pending')) {
    const subjectCount = new Set(pending.map((task) => task.subject)).size;
    return {
      reply: `You have ${pending.length} pending task${pending.length === 1 ? '' : 's'} across ${subjectCount} subject${subjectCount === 1 ? '' : 's'}.`,
    };
  }

  // Checked before "schedule/plan", so "Break down my project plan" breaks the task down.
  if (query.includes('break down') || query.includes('breakdown') || query.includes('steps')) {
    const matchedTask = pending.find((task) => query.includes(task.title.toLowerCase())) || recommended;
    if (!matchedTask) return { reply: 'Add a task first, then I can split it into smaller steps.' };
    const steps = createTaskBreakdown(matchedTask.title, matchedTask.subject, matchedTask.notes);
    return {
      reply: `${matchedTask.title} can be broken into:\n${steps.map((step) => `- ${step}`).join('\n')}`,
      breakdown: { taskId: matchedTask.id, steps },
    };
  }

  // Whole words only, so e.g. "explanation" doesn't count as "plan".
  if (/\b(schedule|planner|plan)\b/.test(query)) {
    const topTasks = pending.slice().sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate)).slice(0, 3);
    if (!topTasks.length) return { reply: 'Your schedule is clear. A review block or practice quiz would be a smart light session.' };
    const blocks = topTasks.map((task, index) => `${index + 1}. 35 min - ${task.title}\n   5 min break, then update status`);
    return { reply: `Study schedule for today:\n${blocks.join('\n')}\nFinish with a 10 min recap and mark progress.` };
  }

  if (query.includes('remind')) {
    const match = pending.find((task) =>
      query.includes(task.subject.toLowerCase()) || query.includes(task.title.toLowerCase().split(' ')[0]),
    );
    const reminderTask = match || recommended;
    if (!reminderTask) return { reply: 'No pending task found to remind you about.' };
    return {
      reply: `Reminder set for today: ${reminderTask.title}. I will keep it in your top focus list.`,
      toast: `Reminder set: ${reminderTask.title} today.`,
    };
  }

  return {
    reply: recommended
      ? `Based on your deadlines, I recommend ${recommended.title}. ${getRecommendationReason(recommended)}`
      : 'You are fully caught up. Add a new assignment or start a study session.',
  };
}

// Promise version that waits a moment first, like a real network request would.
export function getAIResponseAsync(text, tasks, delay = 750) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        resolve(generateAIResponse(text, tasks));
      } catch (error) {
        reject(error);
      }
    }, delay);
  });
}
