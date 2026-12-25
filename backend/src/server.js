import { createServer } from "node:http";
import { createApp } from "./app.js";
import { createLiveUpdateHub } from "./live-updates.js";

const port = Number(process.env.PORT ?? 4000);
const liveUpdates = createLiveUpdateHub();
const app = createApp({ publishProjectEvent: liveUpdates.publish });
const server = createServer(app);

liveUpdates.attach(server, app.locals.authorizeLiveProject);

server.listen(port, () => {
  console.log(`Wedding API listening on port ${port}`);
});
