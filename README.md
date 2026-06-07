# Auto Cleaner

A professional Windows desktop application built with Electron, React, and TypeScript for automated file deletion and application restart scheduling.

## Features

✨ **Core Functionality**
- Automatically delete files from specified paths on a schedule
- Restart one or multiple applications
- Set multiple execution times per day (e.g., 9:00 AM, 2:00 PM, 6:00 PM)
- Browse and select from running processes
- Enable/disable tasks easily
- Real-time activity logging
- **Force Clean button** to manually trigger cleanup anytime

🎨 **User Interface**
- Modern, clean React-based UI
- Task management dashboard
- Modal-based configuration
- Live logs display
- System tray integration

⚙️ **Technical Stack**
- **Electron**: Desktop application framework
- **React 18**: UI library with TypeScript
- **node-schedule**: Task scheduling
- **Windows Task Scheduler**: Optional system integration

## System Requirements

- **Windows 10 or Windows 11**
- **Node.js 14+** (for development)
- **npm or yarn** (for dependency management)

## Installation & Setup

### 1. Clone or Extract the Project

```bash
cd auto-cleaner
```

### 2. Install Dependencies

```bash
npm install
```

This will install all required packages including:
- electron
- react
- react-dom
- typescript
- node-schedule
- And development dependencies

### 3. Development Mode

To run the app in development mode:

```bash
npm run dev
```

This will start both the React dev server and Electron. The app should launch automatically.

### 4. Build for Production

To create a production build:

```bash
npm run build
```

This compiles TypeScript, builds React, and prepares everything for packaging.

### 5. Create Installer (Optional)

To generate a Windows installer and portable executable:

```bash
npm run dist
```

This creates an `dist/` folder with:
- NSIS installer (Auto Cleaner Setup)
- Portable executable

The installer will be created in the `dist/` folder.

## How to Use

### Creating a Cleanup Task

1. **Click "New Task"** button
2. **Configure Settings**:
   - **File Path**: Set to `E:\Auto cleaner` (default)
   - **File Name**: Enter the filename to delete (e.g., `cache.tmp`)
   - **Schedule Times**: Add one or more times (e.g., 09:00, 14:00, 18:00)
   - **Apps to Restart**: Select from running processes
   - **Enable Task**: Toggle to activate

3. **Test Before Saving**:
   - Click "Test File Deletion" to verify the file path
   - Click "↻" next to an app to test restart (careful: it will kill the process)

4. **Save Task**: Click "Create Task"

### Managing Tasks

- **Edit**: Click the ✎ icon on any task card
- **Delete**: Click the ✕ icon to remove a task
- **Force Clean**: Click the ⚡ icon to manually trigger cleanup immediately (same as scheduled)
- **View Status**: Green dot = Active, Gray dot = Inactive
- **Check Logs**: View activity in the "Activity Log" section at the bottom

### Scheduling Format

Times are in 24-hour HH:MM format:
- `09:00` - 9:00 AM
- `14:00` - 2:00 PM
- `18:00` - 6:00 PM
- `00:30` - 12:30 AM

You can add as many time slots as needed per task.

## Force Clean - Manual Execution

The **Force Clean button** (⚡) allows you to manually trigger the cleanup process anytime without waiting for the scheduled time.

### How to Use Force Clean

1. Click the **⚡ icon** on any task card
2. Confirm the action in the popup dialog
3. The app will immediately:
   - Delete the specified file
   - Restart all selected applications
4. Check the Activity Log to confirm execution

### When to Use Force Clean

- **Immediate cleanup needed**: Don't wait for scheduled time
- **Troubleshooting**: Test your cleanup process manually
- **Emergency**: Handle unexpected issues right away
- **Manual override**: Take control anytime

### Force Clean Log Entries

Force clean executions are marked as `[MANUAL]` in the activity log:
```
[2024-01-15T10:45:23Z] [MANUAL] File deleted: E:\Auto cleaner\cache.tmp
[2024-01-15T10:45:24Z] [MANUAL] Application restarted: MyApp.exe
```

## File Structure

```
auto-cleaner/
├── src/
│   ├── main.ts           # Electron main process
│   ├── preload.ts        # IPC bridge
│   ├── App.tsx           # React component
│   ├── App.css           # Styling
│   ├── index.tsx         # React entry point
│   └── index.css         # Global styles
├── public/
│   └── index.html        # HTML template
├── package.json          # Dependencies & scripts
├── tsconfig.json         # TypeScript config
└── README.md             # This file
```

## Configuration

Tasks are automatically saved to:
```
C:\Users\[YourUsername]\AppData\Roaming\Auto Cleaner\config.json
```

This file contains all your task configurations and persists between app sessions.

## Troubleshooting

### App won't start
1. Clear node_modules: `rm -r node_modules` (or delete manually on Windows)
2. Reinstall: `npm install`
3. Run development mode: `npm run dev`

### File deletion not working
1. Verify the file path exists
2. Check file permissions (admin access may be needed)
3. Use "Test File Deletion" to debug

### Application restart fails
1. Ensure the application is actually running
2. Try the test restart function (↻ button)
3. Check that the app path is correct in the selected process

### Tasks not running at scheduled time
1. Verify app is running (not minimized/closed)
2. Check that task is enabled (green dot visible)
3. Confirm time format is correct (HH:MM in 24-hour format)
4. Check Windows system time is accurate

### Need Admin Access
Some file operations may require administrator privileges:

1. Right-click the Auto Cleaner shortcut
2. Select "Run as administrator"

## Advanced: Persistent Background Running

To run Auto Cleaner in the background even after closing:

1. Create a batch file in your startup folder
2. Contents:
```batch
@echo off
start "" "C:\Program Files\Auto Cleaner\Auto Cleaner.exe" --hidden
```

3. Place in:
```
C:\Users\[YourUsername]\AppData\Roaming\Microsoft\Windows\Start Menu\Programs\Startup
```

## Development

### Running TypeScript Compiler Only

```bash
npx tsc
```

### Building React Only

```bash
npm run react-build
```

### Building Electron Only (after other steps)

```bash
npm run electron-dev
```

## Performance Notes

- Logging is limited to 50 most recent entries to maintain performance
- Process list is limited to 100 entries
- Config file is automatically persisted on task changes
- Scheduled jobs run on time using node-schedule

## Security & Privacy

- All data is stored locally on your machine
- No telemetry or data collection
- No network connections made by the app
- File operations are performed with your user privileges

## License

MIT - Feel free to modify and distribute as needed.

## Support

For issues or questions:
1. Check the Activity Log for detailed error messages
2. Verify file paths and permissions
3. Ensure Windows 10/11 is up to date
4. Try running as administrator if encountering permission errors

---

**Version**: 1.0.0
**Last Updated**: 2024
