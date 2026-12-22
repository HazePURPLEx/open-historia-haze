// Invented registration for tests only. No such archive is distributed.
import london from "./london.json" with { type: "json" };

export function fixture(id = "island", bounds = [1, 1, 2, 2], revision = "20260101") {
  return {
    ...london, id, revision, bounds, bytes: 32768,
    sha256: "0123456789abcdef".repeat(4), assetKey: id + "-" + revision,
  };
}
