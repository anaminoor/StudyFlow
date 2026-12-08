import { useContext, useEffect, useRef, useState } from 'react';
import { StoreContext } from '../context/StoreContext.js';
import { ToastContext } from '../context/ToastContext.js';
import PageTitle from '../components/PageTitle.jsx';
import TaskCard from '../components/TaskCard.jsx';
import { countTasksForMember, getProjectTasks } from '../utils/team.js';
import { usePageTitle } from '../hooks/usePageTitle.js';

export default function Team() {
  usePageTitle('Teams — StudyFlow');
  const { tasks, teams, firstName, sendTeamMessage, addTeamFile } = useContext(StoreContext);
  const { showToast } = useContext(ToastContext);
  const [message, setMessage] = useState('');
  const chatBox = useRef(null);

  const team = teams[0]; // the app has one team workspace, as before
  const projectTasks = getProjectTasks(tasks);
  const doneCount = projectTasks.filter((task) => task.completed).length;
  const progress = projectTasks.length ? Math.round((doneCount / projectTasks.length) * 100) : 0;

  // Keep the chat scrolled to the newest message.
  useEffect(() => {
    if (chatBox.current) chatBox.current.scrollTop = chatBox.current.scrollHeight;
  }, [team.chat.length]);

  const handleSend = (event) => {
    event.preventDefault();
    const text = message.trim();
    if (!text) return;
    sendTeamMessage(firstName || 'You', text);
    setMessage('');
  };

  const handleFileChosen = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    addTeamFile(file.name);
    showToast('File added to team workspace.');
    event.target.value = ''; // so choosing the same file again still counts
  };

  return (
    <>
      <PageTitle title="Team Assignments" subtitle="Coordinate group projects, files, chat, and member progress.">
        <button
          type="button"
          className="button button-secondary button-small"
          onClick={() => showToast('Team workspace is ready. Add members by editing the group data in this demo.')}
        >
          Create Group
        </button>
      </PageTitle>

      <div className="team-layout">
        <section className="team-panel">
          <div className="panel-heading">
            <h3>Team Leader Dashboard</h3>
            <span className="count">{progress}%</span>
          </div>
          <div>
            <div className="team-hero">
              <div>
                <span className="eyebrow">{team.name}</span>
                <h3>{progress}% complete</h3>
                <p>Leader: {team.leader} · {team.members.length} members · {projectTasks.length} project tasks</p>
              </div>
              <div className="progress-bar-track"><div className="progress-bar-fill" style={{ width: `${progress}%` }} /></div>
            </div>
            <div className="team-task-list">
              {projectTasks.length === 0 && <div className="mini-empty">Assign a project task from the Tasks page.</div>}
              {projectTasks.map((task) => <TaskCard key={task.id} task={task} />)}
            </div>
          </div>
        </section>

        <section className="team-panel">
          <div className="panel-heading">
            <h3>Member Workload</h3>
            <span className="count">Live</span>
          </div>
          <div>
            {team.members.map((member) => (
              <div className="member-row" key={member}>
                <span className="avatar">{member[0]}</span>
                <strong>{member}</strong>
                <small>{countTasksForMember(tasks, member)} assigned</small>
              </div>
            ))}
          </div>
        </section>

        <section className="team-panel">
          <div className="panel-heading">
            <h3>Chat</h3>
            <span className="count">Project room</span>
          </div>
          <div className="team-chat" ref={chatBox}>
            {team.chat.map((item, index) => (
              <div className="team-message" key={index}>
                <strong>{item.author}</strong>
                <span>{item.message}</span>
              </div>
            ))}
          </div>
          <form className="chat-input-bar" onSubmit={handleSend}>
            <input
              type="text"
              className="chat-input"
              placeholder="Send an update..."
              aria-label="Team message"
              required
              value={message}
              onChange={(event) => setMessage(event.target.value)}
            />
            <button className="button button-primary button-small" type="submit">Send</button>
          </form>
        </section>

        <section className="team-panel">
          <div className="panel-heading">
            <h3>Files</h3>
            <span className="count">Uploads</span>
          </div>
          <label className="file-drop">
            <input type="file" onChange={handleFileChosen} />
            <span>Choose a project file</span>
          </label>
          <div>
            {team.files.map((file, index) => (
              <div className="file-row" key={`${index}-${file}`}>
                <span>File</span>
                <strong>{file}</strong>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
