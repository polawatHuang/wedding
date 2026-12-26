import { env } from './env.js';
import { app } from './app.js';

app.listen(env.port, () => console.log(`wedding api: ${env.port}`));
