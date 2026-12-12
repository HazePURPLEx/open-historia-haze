/*! Open Historia — opening a conversation from the phone © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The phone's Messages (phone.jsx) holds every conversation, but each is still had where the game keeps it: a
// diplomatic thread in the Diplomacy panel (chat.jsx), which listens here and opens on it. A request waits until the
// panel takes it, as a Rostra place does (rostraOpen.js), so the press that first mounts it is not lost.
// { chatId } opens that thread; { country } opens (or starts) one with that person; {} just opens the panel.

let waiting = null;
const listeners = new Set();

export const openPhoneConversation = (request = {}) => {
  waiting = {
    chatId: String(request.chatId ?? "").trim(),
    country: String(request.country ?? "").trim(),
  };
  for (const listener of [...listeners]) listener(waiting);
};

// The request to act on, once: null when none is waiting.
export const takePhoneConversation = () => {
  const request = waiting;
  waiting = null;
  return request;
};

export const onPhoneConversation = (listener) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

// The same for the Advisor's conversations (advisor.jsx): the chief Advisor, or one of its contacts and groups by id.
let waitingThread = "";
const threadListeners = new Set();

export const openPhoneAdvisorThread = (threadId) => {
  waitingThread = String(threadId ?? "").trim();
  for (const listener of [...threadListeners]) listener(waitingThread);
};

export const takePhoneAdvisorThread = () => {
  const thread = waitingThread;
  waitingThread = "";
  return thread;
};

export const onPhoneAdvisorThread = (listener) => {
  threadListeners.add(listener);
  return () => {
    threadListeners.delete(listener);
  };
};
