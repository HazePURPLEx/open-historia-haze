// A campaign can be closed and re-opened while an Advisor read is in flight.
// Keep the intervening switch visible even when both endpoint IDs match.
export function observeAdvisorCampaign(ref, read, subscribe) {
  let active = read()?.activeGameId;
  const unsubscribe = subscribe(() => {
    const current = read()?.activeGameId;
    if (current !== active) {
      active = current;
      ref.current++;
    }
  });
  return () => {
    ref.current++;
    unsubscribe();
  };
}
