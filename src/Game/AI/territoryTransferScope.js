const clean = (value) => String(value ?? "").trim();

// wholeCountry is a scope statement, not a region selector. The losing polity
// therefore comes from fromCode whenever the model supplied it. Older payloads
// sometimes put the polity name in regionId, so keep that as a compatibility
// fallback only when fromCode is absent.
export const wholeCountrySourceToken = (transfer) =>
  clean(transfer?.fromCode) || clean(transfer?.regionId) || clean(transfer?.regionName);

// Whether a transfer that is not marked wholeCountry can only mean all of it: it names the losing country itself where
// a region goes ("Kuwait", from Kuwait), or no place at all. A town the map does not have ("Al Jahrah") is a place of
// its own, and used to hand over all of a country of three regions or fewer (B-50, 2026-12-22).
export const namesWholeCountry = (transfer, {
  resolveOwnerName = (value) => clean(value),
  canonicalOwnerKey = (value) => clean(value).toLowerCase(),
} = {}) => {
  const named = [transfer?.regionId, transfer?.regionName].map(clean).filter(Boolean);
  if (named.length === 0) return true;
  const from = canonicalOwnerKey(clean(transfer?.fromCode));
  return named.some((name) => {
    const key = clean(resolveOwnerName(name)) ? canonicalOwnerKey(name) : "";
    return Boolean(key) && (!from || key === from);
  });
};

export const expandWholeCountryTransfer = (transfer, {
  catalog = [],
  resolveOwnerName = (value) => clean(value),
  canonicalOwnerKey = (value) => clean(value).toLowerCase(),
  ownerKeyOf = () => "",
} = {}) => {
  const sourceToken = wholeCountrySourceToken(transfer);
  if (!sourceToken) return [];

  const sourceName = clean(resolveOwnerName(sourceToken)) || sourceToken;
  const sourceKey = clean(canonicalOwnerKey(sourceName));
  const toKey = clean(canonicalOwnerKey(transfer?.toCode));
  if (!sourceKey) return [];

  return (Array.isArray(catalog) ? catalog : [])
    .filter((region) => {
      const ownerKey = clean(ownerKeyOf(region?.id));
      return ownerKey === sourceKey && ownerKey !== toKey;
    })
    .map((region) => ({
      ...transfer,
      fromCode: clean(resolveOwnerName(transfer?.fromCode)) || sourceName,
      regionId: clean(region?.id),
      regionName: clean(region?.name) || clean(region?.id),
      wholeCountry: undefined,
    }))
    .filter((entry) => entry.regionId);
};
