import { isAxiosError } from 'axios';
import { NOT_ADMIN_MESSAGE } from '../context/auth-context';

export function getLoginErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message === NOT_ADMIN_MESSAGE) {
    return NOT_ADMIN_MESSAGE;
  }

  if (isAxiosError(error)) {
    if (!error.response) {
      return 'Cannot reach the server. Check your connection and try again.';
    }

    switch (error.response.status) {
      case 400:
        return 'Please enter your email or phone number and your password.';
      case 401:
        return 'Invalid email/phone or password.';
      case 403:
        return 'This account is currently inactive.';
      case 429:
        return 'Too many attempts. Please wait a moment and try again.';
    }
  }

  return 'Something went wrong. Please try again.';
}
