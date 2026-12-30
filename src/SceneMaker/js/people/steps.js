/** What is done a little at a time (`steps`, a generator: it says `yield` wherever the page may go on), all at once: gives what it gives. */
export const atOnce = (steps) => { let s = steps.next(); while (!s.done) s = steps.next(); return s.value; };
