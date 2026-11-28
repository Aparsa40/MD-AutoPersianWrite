import { describe, expect, it } from 'vitest';
import { countLinesTo, getScrollRatio, getScrollTopForRatio } from './useScrollSync';

const element = (scrollTop: number, scrollHeight: number, clientHeight: number) => ({
  scrollTop,
  scrollHeight,
  clientHeight,
});

describe('scroll sync mapping', () => {
  it('calculates a normalized scroll ratio', () => {
    expect(getScrollRatio(element(250, 1000, 500))).toBe(0.5);
  });

  it('maps a ratio to the target scrollable range', () => {
    expect(getScrollTopForRatio(element(0, 2000, 500), 0.5)).toBe(750);
  });

  it('handles non-scrollable content without producing invalid values', () => {
    expect(getScrollRatio(element(0, 400, 500))).toBe(0);
    expect(getScrollTopForRatio(element(0, 400, 500), 0.8)).toBe(0);
  });
});

describe('countLinesTo', () => {
  it('returns 1 for the start of any text', () => {
    expect(countLinesTo('line1\nline2\nline3', 0)).toBe(1);
  });

  it('counts newline characters up to the cursor position', () => {
    expect(countLinesTo('line1\nline2', 6)).toBe(2);
    expect(countLinesTo('line1\nline2\nline3', 12)).toBe(3);
    expect(countLinesTo('a\nb\nc', 4)).toBe(3);
  });

  it('treats the end of the text as a valid position', () => {
    expect(countLinesTo('a\nb', 3)).toBe(2);
  });

  it('clamps out-of-range indices safely', () => {
    expect(countLinesTo('abc', 100)).toBe(1);
    expect(countLinesTo('abc', -5)).toBe(1);
    expect(countLinesTo('', 0)).toBe(1);
  });

  it('matches the legacy split-based computation', () => {
    const text = 'one\ntwo\n\nfour\nfive';
    for (let i = 0; i <= text.length; i += 1) {
      expect(countLinesTo(text, i)).toBe(text.slice(0, i).split('\n').length);
    }
  });
});
