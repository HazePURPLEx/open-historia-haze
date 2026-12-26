/*! Open Historia — when the invented people in power were born © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For "Edit how they look" on their page in Power before he has met them (lookAlone.js): a year each, to fit what is written of them there. Once
// they have a card of their own, its date counts and not this. Kept by itself, so that nothing of it goes to his AI with the rest of who they
// are. Only the invented ones: the real ones aren't in it (docs/integration/look-in-power).
const BORN = Object.freeze({
  "gb-okafor": 1974, "gb-hale": 1969, "gb-crane": 1967, "gb-pryce": 1959, "gb-ashdown-reid": 1961, "gb-whitcombe": 1956, "gb-sutcliffe": 1960, "gb-tranter": 1957, "gb-macrae": 1976, "gb-donnelly": 1963,
  "gb-lacey": 1964, "gb-bellamy": 1953, "gb-adeyemi": 1985, "gb-nkemelu": 1954,
  "us-delacroix": 1966, "us-harlan": 1955, "us-whitlock": 1977, "us-voss": 1968, "us-reyes": 1970, "us-lindqvist": 1965, "us-prescott-lane": 1943, "us-bell": 1972, "us-castellan": 1949, "us-mcallister": 1961, "us-tanaka-hill": 1983,
  "fr-benhaddou": 1973, "fr-lauzier": 1947, "fr-kerbrat": 1971, "fr-martinet": 1981, "fr-vasseur": 1962, "fr-delorme": 1957, "fr-abitbol": 1960, "fr-roussel": 1972, "fr-costa": 1958, "fr-faure": 1963, "fr-traore": 1975,
  "de-brandauer": 1952, "de-yildiz": 1982, "de-falkenrath": 1965, "de-petersen": 1968, "de-hartwig": 1961, "de-vonarx": 1974, "de-adler": 1973, "de-kleinschmidt": 1966, "de-otte": 1957, "de-lang": 1954,
  "cn-shen": 1969, "cn-luo": 1955, "cn-fang": 1953, "cn-qiu": 1967, "cn-ma": 1971, "cn-gao": 1970, "cn-wen": 1987, "cn-deng": 1962, "cn-ho": 1979, "cn-bao": 1964,
  "ru-orlova": 1965, "ru-belov": 1948, "ru-zimina": 1963, "ru-gurevich": 1960, "ru-sorokina": 1986, "ru-dugarov": 1969, "ru-morozov": 1956, "ru-liang": 1975, "ru-panin": 1976, "ru-voronova": 1961, "ru-timofeeva": 1967,
  "sa-dosari": 1972, "sa-turki": 1978, "sa-shammari": 1974, "sa-otaibi": 1968, "sa-ghamdi": 1963, "sa-qahtani": 1970, "sa-bawazir": 1959, "sa-harbi": 1986, "sa-anazi": 1951, "sa-mansour": 1980,
});
// "1974", or "" for somebody it isn't kept of.
export const bornInPower = (id) => (Object.hasOwn(BORN, id) ? String(BORN[id]) : "");
