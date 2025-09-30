// Response utility functions

export const createErrorResponse = (message: string, error?: Error | unknown) => ({
  success: false,
  message,
  error: error instanceof Error ? error.message : 'Unknown error'
});

export const createSuccessResponse = <T>(data: T, message?: string) => ({
  success: true,
  data,
  ...(message && { message })
});