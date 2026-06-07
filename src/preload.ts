import { contextBridge, ipcRenderer } from 'electron';

interface ElectronAPI {
  getRunningProcesses: () => Promise<any[]>;
  saveTask: (task: any) => Promise<any>;
  getTasks: () => Promise<any[]>;
  deleteTask: (taskId: string) => Promise<any>;
  testCleanup: (task: any) => Promise<any>;
  testRestart: (appPath: string) => Promise<any>;
  forceClean: (task: any) => Promise<any>;
  onLog: (callback: (log: any) => void) => void;
}

const electronAPI: ElectronAPI = {
  getRunningProcesses: () => ipcRenderer.invoke('get-running-processes'),
  saveTask: (task) => ipcRenderer.invoke('save-task', task),
  getTasks: () => ipcRenderer.invoke('get-tasks'),
  deleteTask: (taskId) => ipcRenderer.invoke('delete-task', taskId),
  testCleanup: (task) => ipcRenderer.invoke('test-cleanup', task),
  testRestart: (appPath) => ipcRenderer.invoke('test-restart', appPath),
  forceClean: (task) => ipcRenderer.invoke('force-clean', task),
  onLog: (callback) => ipcRenderer.on('log', (event, log) => callback(log)),
};

contextBridge.exposeInMainWorld('electronAPI', electronAPI);

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}
