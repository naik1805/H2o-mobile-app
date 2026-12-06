const { spawn } = require("child_process");

const services = [
  { name: "backend", cmd: "npm", args: ["run", "dev:backend"] },
  { name: "client", cmd: "npm", args: ["run", "dev:client"] },
  { name: "supplier", cmd: "npm", args: ["run", "dev:supplier"] },
];

const children = services.map(({ name, cmd, args }) => {
  const child = spawn(cmd, args, { stdio: "inherit", shell: true });
  child.on("exit", (code) => {
    if (code !== null && code !== 0) {
      console.error(`[${name}] exited with code ${code}`);
    }
  });
  return child;
});

function shutdown() {
  for (const child of children) {
    child.kill();
  }
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
