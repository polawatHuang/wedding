import { access, mkdir, readFile, writeFile } from "node:fs/promises";

await mkdir("dist", { recursive: true });
await access("src/app.js");
await access("src/auth.js");
await access("src/server.js");

const app = await readFile("src/app.js", "utf8");
const auth = await readFile("src/auth.js", "utf8");
const server = await readFile("src/server.js", "utf8");

await writeFile("dist/app.js", app);
await writeFile("dist/auth.js", auth);
await writeFile("dist/server.js", server);

await import("../src/app.js");
await import("../src/auth.js");
