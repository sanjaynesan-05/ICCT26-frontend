const { exec } = require('child_process');
exec('node_modules/.bin/tsc --noEmit', (error, stdout, stderr) => {
  if (error) {
    console.error(`exec error: ${error.message}`);
    return;
  }
  console.log(stdout);
});