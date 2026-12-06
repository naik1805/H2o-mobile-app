import http from "http";
import { app } from "./app";
import { initSocket } from "./websocket/socket";
import { env } from "./config/env";

const server = http.createServer(app);
initSocket(server);

server.listen(env.port, () => {
  console.log(`H2O backend listening on port ${env.port}`);
});
