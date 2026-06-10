const { spawn } = require('child_process');
const path = require('path');

const jar = path.join(__dirname, 'daily-project-manage-1.0.0.jar');
const proc = spawn('java', ['-jar', jar], {
  cwd: __dirname,
  stdio: 'inherit',
  windowsHide: true
});
proc.on('close', (code) => process.exit(code));
