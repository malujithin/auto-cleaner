import React, { useState, useEffect } from 'react';
import './App.css';

interface Process {
  pid: number;
  name: string;
  path: string;
}

interface CleanupTask {
  id: string;
  filePath: string;
  fileName: string;
  appsToRestart: Process[];
  times: string[];
  enabled: boolean;
}

const App: React.FC = () => {
  const [tasks, setTasks] = useState<CleanupTask[]>([]);
  const [processes, setProcesses] = useState<Process[]>([]);
  const [logs, setLogs] = useState<string[]>([]);
  const [showNewTaskForm, setShowNewTaskForm] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);

  // Form state
  const [formData, setFormData] = useState<Partial<CleanupTask>>({
    filePath: 'E:\\Auto cleaner',
    fileName: '',
    appsToRestart: [],
    times: ['09:00', '14:00', '18:00'],
    enabled: true,
  });

  useEffect(() => {
    loadTasks();
    loadProcesses();
    setupLogListener();
  }, []);

  const loadTasks = async () => {
    if (window.electronAPI) {
      const allTasks = await window.electronAPI.getTasks();
      setTasks(allTasks);
    } else {
      console.warn('electronAPI is not available. Are you running in a regular browser?');
      setTasks([]);
    }
  };

  const loadProcesses = async () => {
    if (window.electronAPI) {
      const allProcesses = await window.electronAPI.getRunningProcesses();
      setProcesses(allProcesses.slice(0, 100)); // Limit to first 100
    } else {
      setProcesses([]);
    }
  };

  const setupLogListener = () => {
    if (window.electronAPI) {
      window.electronAPI.onLog((log) => {
        setLogs((prev) => [...prev, `[${log.timestamp}] ${log.message}`].slice(-50));
      });
    }
  };

  const handleSaveTask = async () => {
    if (!formData.filePath || !formData.fileName) {
      alert('Please fill in file path and name');
      return;
    }

    if (formData.appsToRestart?.length === 0) {
      alert('Please select at least one app to restart');
      return;
    }

    if (formData.times?.length === 0) {
      alert('Please add at least one schedule time');
      return;
    }

    const task: CleanupTask = {
      id: editingTaskId || Date.now().toString(),
      filePath: formData.filePath || '',
      fileName: formData.fileName || '',
      appsToRestart: formData.appsToRestart || [],
      times: formData.times || [],
      enabled: formData.enabled ?? true,
    };

    if (window.electronAPI) {
      await window.electronAPI.saveTask(task);
    } else {
      console.warn('Task saving disabled in browser mode', task);
    }
    
    setFormData({
      filePath: 'E:\\Auto cleaner',
      fileName: '',
      appsToRestart: [],
      times: ['09:00', '14:00', '18:00'],
      enabled: true,
    });
    setShowNewTaskForm(false);
    setEditingTaskId(null);
    loadTasks();
  };

  const handleEditTask = (task: CleanupTask) => {
    setFormData(task);
    setEditingTaskId(task.id);
    setShowNewTaskForm(true);
  };

  const handleDeleteTask = async (taskId: string) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      if (window.electronAPI) {
        await window.electronAPI.deleteTask(taskId);
      }
      loadTasks();
    }
  };

  const handleAddTime = () => {
    const newTime = '09:00';
    setFormData({
      ...formData,
      times: [...(formData.times || []), newTime],
    });
  };

  const handleUpdateTime = (index: number, value: string) => {
    const newTimes = [...(formData.times || [])];
    newTimes[index] = value;
    setFormData({ ...formData, times: newTimes });
  };

  const handleRemoveTime = (index: number) => {
    const newTimes = (formData.times || []).filter((_, i) => i !== index);
    setFormData({ ...formData, times: newTimes });
  };

  const handleToggleApp = (process: Process) => {
    const apps = formData.appsToRestart || [];
    const exists = apps.some((app) => app.pid === process.pid);

    if (exists) {
      setFormData({
        ...formData,
        appsToRestart: apps.filter((app) => app.pid !== process.pid),
      });
    } else {
      setFormData({
        ...formData,
        appsToRestart: [...apps, process],
      });
    }
  };

  const handleTestCleanup = async () => {
    if (!formData.filePath || !formData.fileName) {
      alert('Please fill in file path and name');
      return;
    }
    if (window.electronAPI) {
      const result = await window.electronAPI.testCleanup(formData as CleanupTask);
      alert(result.message);
    } else {
      alert('Test cleanup requires running in Electron');
    }
  };

  const handleTestRestart = async (appPath: string) => {
    if (window.electronAPI) {
      const result = await window.electronAPI.testRestart(appPath);
      alert(result.message);
    } else {
      alert('Test restart requires running in Electron');
    }
  };

  const handleForceClean = async (task: CleanupTask) => {
    const confirmed = window.confirm(
      `Are you sure you want to force clean "${task.fileName}" and restart ${task.appsToRestart.length} app(s)?\n\nThis will execute immediately.`
    );

    if (confirmed) {
      if (window.electronAPI) {
        try {
          const result = await window.electronAPI.forceClean(task);
          alert(result.message);
        } catch (error) {
          alert('Error executing force clean');
        }
      } else {
        alert('Force clean requires running in Electron');
      }
    }
  };

  const handleBrowseFolder = async () => {
    if (window.electronAPI && window.electronAPI.selectFolder) {
      const folder = await window.electronAPI.selectFolder();
      if (folder) setFormData({ ...formData, filePath: folder });
    }
  };

  const handleBrowseFile = async () => {
    if (window.electronAPI && window.electronAPI.selectFile) {
      const file = await window.electronAPI.selectFile();
      if (file) {
        const isWin = file.includes('\\');
        const separator = isWin ? '\\' : '/';
        const parts = file.split(separator);
        const fileName = parts.pop() || '';
        const filePath = parts.join(separator);
        setFormData({ ...formData, filePath, fileName });
      }
    }
  };

  const handleBrowseApp = async () => {
    if (window.electronAPI && window.electronAPI.selectFile) {
      const file = await window.electronAPI.selectFile();
      if (file) {
        const isWin = file.includes('\\');
        const separator = isWin ? '\\' : '/';
        const name = file.split(separator).pop() || 'Custom App';
        const newApp = { pid: Date.now(), name, path: file };
        const apps = formData.appsToRestart || [];
        setFormData({ ...formData, appsToRestart: [...apps, newApp] });
      }
    }
  };

  const handleTestForceClean = async () => {
    if (!formData.filePath || !formData.fileName) {
      alert('Please fill in file path and name');
      return;
    }
    if (window.electronAPI) {
      const task = {
        ...formData,
        id: editingTaskId || Date.now().toString()
      } as CleanupTask;
      
      const result = await window.electronAPI.forceClean(task);
      alert(result.message);
    } else {
      alert('Force clean requires running in Electron');
    }
  };

  const closeForm = () => {
    setShowNewTaskForm(false);
    setEditingTaskId(null);
    setFormData({
      filePath: 'E:\\Auto cleaner',
      fileName: '',
      appsToRestart: [],
      times: ['09:00', '14:00', '18:00'],
      enabled: true,
    });
  };

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <h1>⚙️ Auto Cleaner</h1>
          <p>Automated file cleanup and application restart scheduler</p>
        </div>
      </header>

      <main className="main">
        <div className="section">
          <div className="section-header">
            <h2>Your Cleanup Tasks</h2>
            <button
              className="btn btn-primary"
              onClick={() => setShowNewTaskForm(true)}
            >
              + New Task
            </button>
          </div>

          {tasks.length === 0 ? (
            <div className="empty-state">
              <p>No tasks yet. Create one to get started.</p>
            </div>
          ) : (
            <div className="tasks-grid">
              {tasks.map((task) => (
                <div key={task.id} className="task-card">
                  <div className="task-header">
                    <div className="task-title">
                      <span className={`status-badge ${task.enabled ? 'active' : 'inactive'}`}>
                        {task.enabled ? '●' : '○'} {task.enabled ? 'Active' : 'Inactive'}
                      </span>
                      <h3>{task.fileName}</h3>
                    </div>
                    <div className="task-actions">
                      <button
                        className="btn-icon btn-force-clean"
                        onClick={() => handleForceClean(task)}
                        title="Force Clean (Run Now)"
                      >
                        ⚡
                      </button>
                      <button
                        className="btn-icon"
                        onClick={() => handleEditTask(task)}
                        title="Edit"
                      >
                        ✎
                      </button>
                      <button
                        className="btn-icon btn-danger"
                        onClick={() => handleDeleteTask(task.id)}
                        title="Delete"
                      >
                        ✕
                      </button>
                    </div>
                  </div>

                  <div className="task-details">
                    <div className="detail-item">
                      <span className="detail-label">Path:</span>
                      <span className="detail-value">{task.filePath}</span>
                    </div>

                    <div className="detail-item">
                      <span className="detail-label">Schedule:</span>
                      <div className="times-list">
                        {task.times.map((time, idx) => (
                          <span key={idx} className="time-badge">
                            {time}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="detail-item">
                      <span className="detail-label">Apps to Restart:</span>
                      <div className="apps-list">
                        {task.appsToRestart.map((app) => (
                          <span key={app.pid} className="app-badge">
                            {app.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Task Form Modal */}
        {showNewTaskForm && (
          <div className="modal-overlay" onClick={closeForm}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>{editingTaskId ? 'Edit Task' : 'Create New Task'}</h2>
                <button className="btn-close" onClick={closeForm}>
                  ✕
                </button>
              </div>

              <div className="modal-body">
                <div className="form-group">
                  <label>File Path</label>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input
                      type="text"
                      value={formData.filePath || ''}
                      onChange={(e) =>
                        setFormData({ ...formData, filePath: e.target.value })
                      }
                      placeholder="e.g., E:\Auto cleaner"
                      style={{ flex: 1 }}
                    />
                    <button type="button" className="btn btn-secondary" onClick={handleBrowseFolder}>
                      Browse Folder
                    </button>
                  </div>
                </div>

                <div className="form-group">
                  <label>File Name</label>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input
                      type="text"
                      value={formData.fileName || ''}
                      onChange={(e) =>
                        setFormData({ ...formData, fileName: e.target.value })
                      }
                      placeholder="e.g., cache.tmp"
                      style={{ flex: 1 }}
                    />
                    <button type="button" className="btn btn-secondary" onClick={handleBrowseFile}>
                      Browse File
                    </button>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px', marginBottom: '15px' }}>
                  <button className="btn btn-secondary" onClick={handleTestCleanup}>
                    Test File Deletion
                  </button>
                  <button className="btn btn-primary" onClick={handleTestForceClean} style={{ backgroundColor: '#f39c12' }}>
                    ⚡ Force Clean & Restart
                  </button>
                </div>

                <div className="form-group">
                  <label>Schedule Times (HH:MM)</label>
                  <div className="times-input">
                    {(formData.times || []).map((time, idx) => (
                      <div key={idx} className="time-input-group">
                        <input
                          type="time"
                          value={time}
                          onChange={(e) => handleUpdateTime(idx, e.target.value)}
                        />
                        <button
                          className="btn-icon btn-danger"
                          onClick={() => handleRemoveTime(idx)}
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                  <button
                    className="btn btn-secondary"
                    onClick={handleAddTime}
                  >
                    + Add Time
                  </button>
                </div>

                <div className="form-group">
                  <label>Applications to Restart</label>
                  <div className="processes-list" style={{ marginBottom: '8px' }}>
                    {processes.map((process) => (
                      <label key={process.pid} className="checkbox-item">
                        <input
                          type="checkbox"
                          checked={(formData.appsToRestart || []).some(
                            (app) => app.pid === process.pid
                          )}
                          onChange={() => handleToggleApp(process)}
                        />
                        <span className="process-name">{process.name}</span>
                        <button
                          type="button"
                          className="btn-icon btn-sm"
                          onClick={() => handleTestRestart(process.path)}
                          title="Test restart"
                        >
                          ↻
                        </button>
                      </label>
                    ))}
                    {(formData.appsToRestart || []).filter(app => !processes.find(p => p.pid === app.pid)).map(app => (
                      <label key={app.pid} className="checkbox-item">
                        <input
                          type="checkbox"
                          checked={true}
                          onChange={() => handleToggleApp(app)}
                        />
                        <span className="process-name">{app.name}</span>
                        <button
                          type="button"
                          className="btn-icon btn-sm"
                          onClick={() => handleTestRestart(app.path)}
                          title="Test restart"
                        >
                          ↻
                        </button>
                      </label>
                    ))}
                  </div>
                  <button type="button" className="btn btn-secondary" onClick={handleBrowseApp}>
                    + Browse Application...
                  </button>
                </div>

                <div className="form-group">
                  <label className="checkbox-item">
                    <input
                      type="checkbox"
                      checked={formData.enabled ?? true}
                      onChange={(e) =>
                        setFormData({ ...formData, enabled: e.target.checked })
                      }
                    />
                    <span>Enable this task</span>
                  </label>
                </div>
              </div>

              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={closeForm}>
                  Cancel
                </button>
                <button className="btn btn-primary" onClick={handleSaveTask}>
                  {editingTaskId ? 'Update Task' : 'Create Task'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Logs Section */}
        <div className="section">
          <h2>Activity Log</h2>
          <div className="logs-container">
            {logs.length === 0 ? (
              <p className="no-logs">No activity yet. Tasks will appear here when they run.</p>
            ) : (
              <div className="logs-list">
                {logs.map((log, idx) => (
                  <div key={idx} className="log-entry">
                    {log}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
