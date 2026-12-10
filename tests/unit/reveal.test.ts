import { describe, expect, it } from 'vitest';
import { REVEAL_SCRIPT } from '@/components/site/reveal-script';

describe('inline reveal script', () => {
  it('is self-contained JavaScript (no imports or helpers)', () => {
    expect(() => new Function(REVEAL_SCRIPT)).not.toThrow();
    expect(REVEAL_SCRIPT).not.toMatch(/\brequire\(|\bimport\b|__webpack|_interop/);
  });
});
