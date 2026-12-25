export type ApiErrorResponse = {
  error: {
    code: 'NOT_FOUND' | 'INTERNAL_ERROR';
    message: string;
    requestId: string;
  };
};
