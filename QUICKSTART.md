# Auto Cleaner - Quick Start Guide

## ⚡ 5-Minute Setup

### Step 1: Install Node.js
1. Download from https://nodejs.org/ (LTS version recommended)
2. Run the installer and follow the prompts
3. Restart your computer
4. Verify installation:
   ```
   node --version
   npm --version
   ```

### Step 2: Extract and Navigate to Project
```
Extract the auto-cleaner folder
Open Command Prompt or PowerShell in the auto-cleaner folder
```

### Step 3: Install Dependencies
```
npm install
```
This will take 2-5 minutes. You'll see many packages being installed.

### Step 4: Run the App
```
npm run dev
```
The app should launch automatically! ✨

---

## 🎯 First Task Setup

Once the app is running:

1. **Click "New Task"** button
2. **File Configuration**
   - Path: `E:\Auto cleaner` (already filled)
   - Name: Type the file name you want to delete
3. **Add Schedule Times**
   - Click "+ Add Time"
   - Set times like: 09:00, 14:00, 18:00
4. **Select Apps to Restart**
   - Check the boxes for apps you want to restart
   - Use the ↻ button to test an app restart
5. **Click "Create Task"**

That's it! ✅ Your task is scheduled and running.

---

## ⚡ Force Clean - Run Tasks Manually

Don't want to wait for the scheduled time? Use **Force Clean**:

1. Click the **⚡ icon** on any task card
2. Confirm the action
3. Your cleanup runs immediately!

Perfect for when you need to clean right now instead of waiting for 2:00 PM.

---

## 📦 Building for Distribution

When you're ready to share or use on other computers:

```
npm run dist
```

This creates an installer in the `dist/` folder that you can distribute to other Windows machines.

---

## 🔧 Troubleshooting the First Run

| Problem | Solution |
|---------|----------|
| Command not found | Make sure Node.js is installed |
| Dependencies fail | Delete node_modules folder and run npm install again |
| App won't start | Check firewall isn't blocking it, or run as administrator |
| Port 3000 in use | Close other apps or kill the process using port 3000 |

---

## ❓ Common Questions

**Q: Where are my tasks saved?**
A: In `C:\Users\[YourName]\AppData\Roaming\Auto Cleaner\config.json`

**Q: Can I edit tasks?**
A: Yes! Click the ✎ icon on any task card.

**Q: What if the file doesn't exist?**
A: The cleanup will log an error, but other apps will still restart.

**Q: Can I run multiple tasks?**
A: Yes! Create as many tasks as you need with different files/apps/times.

**Q: Does the app need to stay open?**
A: Yes, the app needs to be running for tasks to execute on schedule.

---

## 🚀 Advanced: Auto-Start on Boot

To make Auto Cleaner start automatically when you log in:

1. Build the app: `npm run dist`
2. Install it: Run the installer from `dist/` folder
3. Create a shortcut to `Auto Cleaner.exe`
4. Move that shortcut to:
   ```
   C:\Users\[YourName]\AppData\Roaming\Microsoft\Windows\Start Menu\Programs\Startup
   ```

Done! Auto Cleaner will start automatically on next reboot.

---

## 📞 Support

If something doesn't work:
1. Check the Activity Log section at the bottom of the app
2. Look for error messages
3. Try the "Test" buttons to diagnose issues
4. Run as administrator if you get permission errors

---

**Ready? Run `npm install` and then `npm run dev` to get started!** 🎉
