// Every audience member gets a random, anonymous id that is remembered in this browser.
// It lets the server count "one vote per person" without anyone creating an account.

const STORAGE_KEY = 'pulseroom:participantId';
let memoryId = null; // fallback if the browser blocks storage (e.g. some private modes)

// Make a random UUID v4, e.g. "3f2a9c1e-7b4d-4e2a-9c1f-0a8b7c6d5e4f"
const makeId = () => {
  if (crypto.randomUUID) return crypto.randomUUID();

  // Fallback for pages not served over HTTPS/localhost (e.g. a phone on your Wi-Fi)
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40; // version 4
  bytes[8] = (bytes[8] & 0x3f) | 0x80; // variant
  const hex = [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
};

export const getParticipantId = () => {
  try {
    let id = localStorage.getItem(STORAGE_KEY);
    if (!id) {
      id = makeId();
      localStorage.setItem(STORAGE_KEY, id);
    }
    return id;
  } catch {
    // Storage blocked → keep one id for as long as this page is open
    memoryId ??= makeId();
    return memoryId;
  }
};
