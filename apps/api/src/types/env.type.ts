export type WorkerBindings = {
  APP_ENV?: string;
  DEV_CORS_ORIGINS?: string;
};

export type ApiEnv = {
  Bindings: WorkerBindings;
  Variables: { requestId: string };
};
