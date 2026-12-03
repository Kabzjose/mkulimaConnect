import axios from 'axios';

interface ErrorOptions {
  /** Use when the request is a login attempt so 401 reads as invalid credentials rather than an expired session. */
  isAuthAttempt?: boolean;
  /** Default message when no specific cause can be inferred. */
  fallback?: string;
}

const DEFAULT_FALLBACK = 'Something went wrong. Please try again in a moment.';

/** Converts Axios/NestJS errors into clear, non-technical messages for everyday users. */
export function getFriendlyErrorMessage(error: unknown, options: ErrorOptions = {}): string {
  const { isAuthAttempt = false, fallback = DEFAULT_FALLBACK } = options;

  if (!axios.isAxiosError(error)) {
    return fallback;
  }

  if (error.code === 'ECONNABORTED') {
    return 'This request took too long. Please check your connection and try again.';
  }

  // Network offline or backend unreachable (no HTTP response received).
  if (!error.response) {
    return 'We’re having trouble connecting right now. Please check your internet connection and try again.';
  }

  const { status, data } = error.response;
  const rawMessage = (data as { message?: string | string[] } | undefined)?.message;
  const serverMessage = Array.isArray(rawMessage) ? rawMessage[0] : rawMessage;

  if (status === 401) {
    if (isAuthAttempt) {
      return typeof serverMessage === 'string' && serverMessage.trim()
        ? serverMessage
        : 'Incorrect email or password. Please check your details and try again.';
    }
    return 'Your session has expired. Please log in again to continue.';
  }

  if (status === 403) {
    return typeof serverMessage === 'string' && serverMessage.trim()
      ? serverMessage
      : 'You don’t have permission to perform this action.';
  }

  if (status === 404) {
    return typeof serverMessage === 'string' && serverMessage.trim()
      ? serverMessage
      : 'We couldn’t find what you were looking for.';
  }

  if (status === 409) {
    return typeof serverMessage === 'string' && serverMessage.trim()
      ? serverMessage
      : 'An account with those details already exists.';
  }

  if (status === 400 || status === 422) {
    if (typeof serverMessage === 'string' && serverMessage.trim()) {
      return formatValidationMessage(serverMessage);
    }
    return 'Please double-check the information you entered and try again.';
  }

  if (status >= 500) {
    return 'Something went wrong on our end. Please try again in a few moments.';
  }

  return typeof serverMessage === 'string' && serverMessage.trim() ? serverMessage : fallback;
}

/** Capitalizes and cleans up class-validator phrasing for end users. */
function formatValidationMessage(message: string): string {
  const trimmed = message.trim();
  if (!trimmed) return 'Please check your details and try again.';
  const capitalized = trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
  return capitalized.endsWith('.') ? capitalized : `${capitalized}.`;
}
