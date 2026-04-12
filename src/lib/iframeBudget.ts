type Listener = () => void;

const MAX_ACTIVE = 16;
const waiters: Listener[] = [];
let activeCount = 0;

export function requestSlot(): boolean {
  if (activeCount < MAX_ACTIVE) {
    activeCount++;
    return true;
  }
  return false;
}

export function waitForSlot(cb: Listener): () => void {
  waiters.push(cb);
  return () => {
    const idx = waiters.indexOf(cb);
    if (idx !== -1) waiters.splice(idx, 1);
  };
}

export function releaseSlot() {
  activeCount = Math.max(0, activeCount - 1);
  queueMicrotask(drainQueue);
}

function drainQueue() {
  while (waiters.length > 0 && activeCount < MAX_ACTIVE) {
    const next = waiters.shift();
    if (next) {
      activeCount++;
      next();
    }
  }
}
