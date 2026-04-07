/**
 * User-facing copy for expense load failures. Raw Firebase / Firestore messages must never be shown in UI.
 */
export const EXPENSE_LOAD_FAILED_MESSAGE = 'Unable to load data. Please try again.';

/**
 * Logs the real error (dev / diagnostics) and returns a safe message for state and UI.
 */
export function logAndNormalizeExpenseLoadError(context: string, err: unknown): string {
  const technical =
    err && typeof err === 'object' && 'message' in err && typeof (err as Error).message === 'string'
      ? (err as Error).message
      : String(err);

  if (__DEV__) {
    console.warn(`[HisabWise][Expenses][${context}]`, technical, err);
  } else {
    console.warn(`[HisabWise][Expenses][${context}] failed`);
  }

  return EXPENSE_LOAD_FAILED_MESSAGE;
}
