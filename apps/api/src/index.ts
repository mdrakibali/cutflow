import { createApp } from './app';
import { resolveD1Session } from './modules/auth/auth.service';

const app = createApp(resolveD1Session);

export default app;
