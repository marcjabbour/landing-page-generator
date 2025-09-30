// Application constants

export const POLLING_CONFIG = {
  MAX_ATTEMPTS: 30,
  INTERVAL_MS: 1000,
  TIMEOUT_MS: 30000
} as const;

export const CHAT_CONFIG = {
  MESSAGE_ID_PREFIX: 'msg',
  SCROLL_BEHAVIOR: 'smooth'
} as const;

export const API_CONFIG = {
  TIMEOUT_MS: 10000,
  RETRY_ATTEMPTS: 3
} as const;