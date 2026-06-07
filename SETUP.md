# Auto Cleaner - Complete Setup Instructions

Welcome! You now have a complete, production-ready Electron + React + TypeScript application called **Auto Cleaner**.

## 📋 What You Got

A fully functional Windows desktop app (Windows 10/11) that:
- ✅ Automatically deletes files on a schedule
- ✅ Restarts multiple applications
- ✅ Runs tasks at specific times daily
- ✅ Has a modern, professional UI
- ✅ Stores configuration persistently
- ✅ Shows live activity logs

## 🚀 Getting Started (3 Steps)

### 1. Install Node.js
Download and install from: https://nodejs.org/ (LTS version)
Then restart your computer.

### 2. Open Command Prompt/PowerShell in the auto-cleaner folder
```
cd path\to\auto-cleaner
```

### 3. Install and Run
```
npm install
npm run dev
```

**That's it!** The app should launch automatically.

---

## 📂 File Structure You Received

```
auto-cleaner/
├── src/
│   ├── main.ts              ← Electron main process (file deletion, process management)
│   ├── preload.ts           ← IPC bridge (communication layer)
│   ├── App.tsx              ← React UI component
│   ├── App.css              ← Styling (modern, professional design)
│   ├── index.tsx            ← React entry point
│   └── index.css            ← Global styles
├── public/
│   └── index.html           ← HTML template
├── package.json             ← Dependencies and scripts
├── tsconfig.json            ← TypeScript configuration
├── .gitignore               ← Git ignore rules
├── README.md                ← Full documentation
├── QUICKSTART.md            ← Quick reference
└── SETUP.md                 ← This file
```

---

## 🎯 Typical Workflow

### Development
```bash
npm run dev
```
This runs both React dev server and Electron. Changes auto-refresh.

### Building for Production
```bash
npm run build
```
Creates optimized React build and compiles TypeScript.

### Creating Installer (for distribution)
```bash
npm run dist
```
Creates a Windows installer in the `dist/` folder.

---

## ✨ Key Features Explained

### Task Management
- Create, edit, delete cleanup tasks
- Each task can delete one file and restart multiple apps
- Disable/enable tasks without deleting them

### Scheduling
- Set multiple times per day (e.g., 09:00, 14:00, 18:00)
- Uses cron-style scheduling (node-schedule)
- Times are in 24-hour HH:MM format

### Process Selection
- Browse all running processes
- Select which apps to restart
- Test buttons to verify actions before saving

### Activity Logging
- Real-time logs of all cleanup executions
- Timestamps and success/failure messages
- Last 50 activities displayed

---

## 🔍 Example: Creating Your First Task

1. **Click "New Task"**
2. **Set File Path & Name**
   - Path: `E:\Auto cleaner` (default)
   - Name: `cache.tmp`
3. **Add Schedule Times**
   - Click "+ Add Time"
   - Set: 09:00, 14:00, 18:00
4. **Select Apps to Restart**
   - Find your app in the list
   - Check the checkbox
   - Optionally test with ↻ button
5. **Create Task**

Done! ✅ The task will run automatically at those times.

---

## ⚙️ Technical Details

**Tech Stack:**
- Electron (desktop framework)
- React 18 (UI)
- TypeScript (type safety)
- node-schedule (task scheduling)

**Architecture:**
- Main Process: File operations, process management, scheduling
- Preload Script: Secure IPC communication
- React UI: Task management interface
- Config Storage: JSON file in AppData

**Data Flow:**
1. User creates task in React UI
2. IPC message sent to main process
3. Main process validates and schedules job
4. Config saved to disk
5. Job executes at scheduled time
6. Results logged and displayed

---

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| `npm: command not found` | Node.js not installed or not in PATH |
| Port 3000 in use | Close other apps or kill process |
| Dependencies installation fails | Delete node_modules and try again |
| App won't delete file | Check path exists and permissions |
| App won't restart process | Ensure it's running and path is correct |
| Tasks not executing | Verify app is running and time format is correct |

---

## 📖 Next Steps

1. **Read**: `QUICKSTART.md` for fast reference
2. **Explore**: Check `README.md` for full documentation
3. **Customize**: Modify `src/App.css` to change colors/styling
4. **Build**: Run `npm run dist` when ready to share

---

## 💡 Pro Tips

1. **Admin Rights**: Some file operations need admin. Run as administrator if needed.
2. **Persistence**: App config is saved automatically. Restart preserves all tasks.
3. **Testing**: Use the Test buttons before enabling tasks.
4. **Logs**: Check activity logs if something isn't working.
5. **Startup**: Add shortcut to Windows Startup folder for auto-launch.

---

## 📝 Customization Ideas

Want to extend the app? Here are some ideas:

- Add email notifications on task completion
- Create task templates for common scenarios
- Add file backup before deletion
- Implement task history/statistics
- Add multiple file patterns per task
- Create web UI for remote management

---

## 🆘 Help

If you get stuck:
1. Check `README.md` - comprehensive documentation
2. Run `npm run dev` with dev tools open (F12)
3. Check Windows Event Viewer for system errors
4. Verify paths and permissions in the UI

---

## ✅ Verification Checklist

Before deploying, verify:

- [ ] npm install completes without errors
- [ ] npm run dev launches the app
- [ ] Can create a new task
- [ ] Can select apps from running processes
- [ ] Can set multiple schedule times
- [ ] Test file deletion works
- [ ] Test app restart works
- [ ] Task is saved and persists
- [ ] Activity logs show execution
- [ ] npm run dist creates installer

---

## 📞 Support Resources

- **Full Docs**: See `README.md`
- **Quick Start**: See `QUICKSTART.md`
- **Node.js Docs**: https://nodejs.org/docs
- **Electron Docs**: https://www.electronjs.org/docs
- **React Docs**: https://react.dev

---

**You're all set! Run `npm install && npm run dev` and enjoy Auto Cleaner! 🎉**
