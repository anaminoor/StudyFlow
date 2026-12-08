// Team workspace helpers (Team page).

// Makes sure a saved team has the lists the Team page needs.
export function normalizeTeam(team) {
  return {
    ...team,
    members: Array.isArray(team.members) ? team.members : [],
    files: Array.isArray(team.files) ? team.files : [],
    chat: Array.isArray(team.chat) ? team.chat : [],
  };
}

// Tasks that belong to the group project.
export function getProjectTasks(tasks) {
  return tasks.filter((task) =>
    String(task.assignee || '').toLowerCase().includes('team') ||
    String(task.title || '').toLowerCase().includes('project'),
  );
}

export function countTasksForMember(tasks, member) {
  const name = member.toLowerCase();
  return tasks.filter((task) => String(task.assignee || '').toLowerCase().includes(name)).length;
}
