import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { parseEntityFlow } from './entityFlowParser';

// Strategy A from tests/fixtures/entityFlow/PARSER_ENTRY.md: drop replay
// ZIPs into tests/fixtures/entityFlow/ alongside `<name>.expected.json`,
// captured by running the legacy widget against the same log. The test
// skips gracefully when no fixtures exist so CI stays green until the
// corpus is built.
const FIX = path.resolve(__dirname, '../../../../tests/fixtures/entityFlow');
const zips = existsSync(FIX) ? readdirSync(FIX).filter((f) => f.endsWith('.zip')) : [];

describe('entity flow parity', () => {
  if (zips.length === 0) {
    it.skip('no fixture ZIPs captured yet — provide via tests/fixtures/entityFlow/<name>.zip + .expected.json', () => {
      // skipped
    });
    return;
  }
  it.each(zips)('parses %s identically to the jquery widget', (zip) => {
    const expected = JSON.parse(
      readFileSync(path.join(FIX, zip.replace('.zip', '.expected.json')), 'utf8'),
    );
    const actual = parseEntityFlow(readFileSync(path.join(FIX, zip)));
    expect(actual).toEqual(expected);
  });
});
