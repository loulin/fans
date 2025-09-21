export const SESSION_ROTATED_EVENT = 'fans:session-rotated';
export const SESSION_FORBIDDEN_EVENT = 'fans:session-forbidden';

export function notifySessionRotated(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(SESSION_ROTATED_EVENT));
}

export function notifyForbiddenAccess(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(SESSION_FORBIDDEN_EVENT));
}

type EventCallback = () => void;

export function subscribeSessionEvents(callback: EventCallback): () => void {
  if (typeof window === 'undefined') {
    return () => undefined;
  }

  const handler = () => callback();
  window.addEventListener(SESSION_ROTATED_EVENT, handler);
  window.addEventListener(SESSION_FORBIDDEN_EVENT, handler);

  return () => {
    window.removeEventListener(SESSION_ROTATED_EVENT, handler);
    window.removeEventListener(SESSION_FORBIDDEN_EVENT, handler);
  };
}
