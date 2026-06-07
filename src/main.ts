import { app, BrowserWindow, ipcMain, Menu, Tray, dialog } from 'electron';
import * as path from 'path';
import * as fs from 'fs';
import { execSync, spawn } from 'child_process';
import * as schedule from 'node-schedule';

interface CleanupTask {
  id: string;
  filePath: string;
  fileName: string;
  appsToRestart: Array<{ pid: number; name: string; path: string }>;
  times: string[];
  enabled: boolean;
  scheduledJobs: schedule.Job[];
}

let mainWindow: BrowserWindow | null = null;
let tray: Tray | null = null;
let isQuitting = false;
const configPath = path.join(app.getPath('userData'), 'config.json');
let cleanupTasks: Map<string, CleanupTask> = new Map();

const isDevelopment = !app.isPackaged || process.env.NODE_ENV === 'development';

function createWindow() {
  const iconPath = path.join(__dirname, '../assets/icon.png');
  const preloadPath = path.join(__dirname, './preload.js');

  mainWindow = new BrowserWindow({
    width: 1000,
    height: 700,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      preload: preloadPath,
      contextIsolation: true,
      nodeIntegration: false,
    },
    icon: fs.existsSync(iconPath) ? iconPath : undefined,
  });

  const startUrl = isDevelopment
    ? 'http://localhost:3000'
    : `file://${path.join(__dirname, '../build/index.html')}`;

  mainWindow.loadURL(startUrl);

  if (isDevelopment) {
    mainWindow.webContents.openDevTools();
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  mainWindow.on('minimize', (event: any) => {
    event.preventDefault();
    mainWindow?.hide();
  });

  mainWindow.on('close', (event: any) => {
    if (!isQuitting) {
      event.preventDefault();
      mainWindow?.hide();
    }
  });
}

function createTray() {
  const trayImage = path.join(__dirname, '../assets/tray-icon.png');
  tray = new Tray(trayImage);

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Show',
      click: () => {
        mainWindow?.show();
      },
    },
    {
      label: 'Quit',
      click: () => {
        isQuitting = true;
        app.quit();
      },
    },
  ]);

  tray.setContextMenu(contextMenu);
  tray.on('double-click', () => {
    mainWindow?.show();
  });
}

// Get list of running processes
function getRunningProcesses(): Array<{ pid: number; name: string; path: string }> {
  try {
    const result = execSync(
      'tasklist /FO LIST /V',
      { encoding: 'utf-8' }
    );

    const processes: Array<{ pid: number; name: string; path: string }> = [];
    const lines = result.split('\n');
    let currentProcess: any = {};

    for (const line of lines) {
      if (line.includes('PID')) {
        const pidMatch = line.match(/PID\s+:\s+(\d+)/);
        if (pidMatch) currentProcess.pid = parseInt(pidMatch[1]);
      } else if (line.includes('Image Name')) {
        const nameMatch = line.match(/Image Name\s+:\s+(.+)/);
        if (nameMatch) currentProcess.name = nameMatch[1].trim();
      } else if (line.includes('Executable Path')) {
        const pathMatch = line.match(/Executable Path\s+:\s+(.+)/);
        if (pathMatch) {
          currentProcess.path = pathMatch[1].trim();
          if (currentProcess.pid && currentProcess.name) {
            processes.push({
              pid: currentProcess.pid,
              name: currentProcess.name,
              path: currentProcess.path || 'Unknown',
            });
            currentProcess = {};
          }
        }
      }
    }

    return processes;
  } catch (error) {
    console.error('Error getting processes:', error);
    return [];
  }
}

// Delete file
function deleteFile(filePath: string): { success: boolean; message: string } {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      return { success: true, message: `File deleted: ${filePath}` };
    }
    return { success: false, message: `File not found: ${filePath}` };
  } catch (error: any) {
    return { success: false, message: `Error deleting file: ${error.message}` };
  }
}

// Restart application
function restartApp(appPath: string): { success: boolean; message: string } {
  try {
    // Kill the process if running
    const processName = path.basename(appPath);
    try {
      execSync(`taskkill /IM ${processName} /F`, { stdio: 'ignore' });
    } catch {
      // Process might not be running
    }

    // Wait a moment before restarting
    setTimeout(() => {
      spawn(appPath, { detached: true, stdio: 'ignore' });
    }, 2000);

    return { success: true, message: `Application restarted: ${processName}` };
  } catch (error: any) {
    return { success: false, message: `Error restarting app: ${error.message}` };
  }
}

// Load configuration
function loadConfig() {
  try {
    if (fs.existsSync(configPath)) {
      const data = fs.readFileSync(configPath, 'utf-8');
      const tasks = JSON.parse(data);
      cleanupTasks = new Map(Object.entries(tasks));
    }
  } catch (error) {
    console.error('Error loading config:', error);
  }
}

// Save configuration
function saveConfig() {
  try {
    const data = Object.fromEntries(cleanupTasks);
    fs.writeFileSync(configPath, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error saving config:', error);
  }
}

// Schedule cleanup tasks
function scheduleCleanupTasks() {
  cleanupTasks.forEach((task) => {
    if (task.enabled) {
      task.times.forEach((time) => {
        const job = schedule.scheduleJob(time, () => {
          executeCleanuUp(task);
        });
        task.scheduledJobs.push(job);
      });
    }
  });
}

// Execute cleanup
function executeCleanuUp(task: CleanupTask) {
  const fullPath = path.join(task.filePath, task.fileName);
  console.log(`[${new Date().toISOString()}] Executing cleanup: ${fullPath}`);

  const deleteResult = deleteFile(fullPath);
  console.log(deleteResult.message);

  // Restart applications
  task.appsToRestart.forEach((app) => {
    const restartResult = restartApp(app.path);
    console.log(restartResult.message);
    mainWindow?.webContents.send('log', {
      timestamp: new Date().toISOString(),
      message: restartResult.message,
    });
  });
}

// IPC Handlers
ipcMain.handle('select-folder', async () => {
  const result = await dialog.showOpenDialog({
    properties: ['openDirectory']
  });
  if (result.canceled) return null;
  return result.filePaths[0];
});

ipcMain.handle('select-file', async () => {
  const result = await dialog.showOpenDialog({
    properties: ['openFile']
  });
  if (result.canceled) return null;
  return result.filePaths[0];
});

ipcMain.handle('get-running-processes', async () => {
  return getRunningProcesses();
});

ipcMain.handle('save-task', async (event, task: CleanupTask) => {
  try {
    // Cancel existing scheduled jobs
    if (cleanupTasks.has(task.id)) {
      cleanupTasks.get(task.id)?.scheduledJobs.forEach((job) => job.cancel());
    }

    cleanupTasks.set(task.id, { ...task, scheduledJobs: [] });
    saveConfig();

    // Schedule new jobs if enabled
    if (task.enabled) {
      task.times.forEach((time) => {
        const job = schedule.scheduleJob(time, () => {
          executeCleanuUp(task);
        });
        task.scheduledJobs.push(job);
      });
    }

    return { success: true, message: 'Task saved' };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
});

ipcMain.handle('get-tasks', async () => {
  const tasks = Array.from(cleanupTasks.values()).map((task) => ({
    ...task,
    scheduledJobs: [], // Don't send job objects
  }));
  return tasks;
});

ipcMain.handle('delete-task', async (event, taskId: string) => {
  try {
    const task = cleanupTasks.get(taskId);
    if (task) {
      task.scheduledJobs.forEach((job) => job.cancel());
      cleanupTasks.delete(taskId);
      saveConfig();
    }
    return { success: true, message: 'Task deleted' };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
});

ipcMain.handle('test-cleanup', async (event, task: CleanupTask) => {
  return deleteFile(path.join(task.filePath, task.fileName));
});

ipcMain.handle('test-restart', async (event, appPath: string) => {
  return restartApp(appPath);
});

ipcMain.handle('force-clean', async (event, task: CleanupTask) => {
  try {
    console.log(
      `[${new Date().toISOString()}] Force Clean initiated for: ${task.fileName}`
    );
    
    // Execute the cleanup
    const fullPath = path.join(task.filePath, task.fileName);
    const deleteResult = deleteFile(fullPath);
    console.log(deleteResult.message);

    // Log to UI
    mainWindow?.webContents.send('log', {
      timestamp: new Date().toISOString(),
      message: `[MANUAL] ${deleteResult.message}`,
    });

    // Restart applications
    task.appsToRestart.forEach((app) => {
      const restartResult = restartApp(app.path);
      console.log(restartResult.message);
      mainWindow?.webContents.send('log', {
        timestamp: new Date().toISOString(),
        message: `[MANUAL] ${restartResult.message}`,
      });
    });

    return {
      success: true,
      message: 'Force clean executed successfully',
    };
  } catch (error: any) {
    return {
      success: false,
      message: `Force clean failed: ${error.message}`,
    };
  }
});

// App lifecycle
app.on('ready', () => {
  createWindow();
  createTray();
  loadConfig();
  scheduleCleanupTasks();
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  } else {
    mainWindow.show();
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
