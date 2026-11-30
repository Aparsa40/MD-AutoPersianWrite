import { describe, expect, it } from 'vitest';
import { isNewerVersion, normalizeVersion } from './updateChecker';

describe('normalizeVersion', () => {
  it('removes a leading v prefix', () => {
    expect(normalizeVersion('v2.8.0')).toBe('2.8.0');
  });

  it('removes prerelease metadata for stable numeric comparison', () => {
    expect(normalizeVersion('2.8.0-rc.1')).toBe('2.8.0');
  });
});

describe('isNewerVersion', () => {
  it('detects a newer patch version', () => {
    expect(isNewerVersion('2.7.3', '2.7.2')).toBe(true);
  });

  it('detects a newer minor version', () => {
    expect(isNewerVersion('2.8.0', '2.7.2')).toBe(true);
  });

  it('detects a newer major version', () => {
    expect(isNewerVersion('3.0.0', '2.9.9')).toBe(true);
  });

  it('rejects equal and older versions', () => {
    expect(isNewerVersion('2.7.2', '2.7.2')).toBe(false);
    expect(isNewerVersion('2.7.1', '2.7.2')).toBe(false);
  });

  it('rejects malformed or incomplete versions', () => {
    expect(isNewerVersion('2.8', '2.7.2')).toBe(false);
    expect(isNewerVersion('latest', '2.7.2')).toBe(false);
  });
});
