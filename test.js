console.log(typeof require('electron'));
console.log(Object.keys(require('electron')));
console.log(process.versions);
app = require('electron').app;
console.log('app is:', typeof app);
if (app) app.quit();
