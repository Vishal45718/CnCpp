import { describe, expect, it } from 'vitest';
import { layoutBytes, pointerArithmetic, quizScore } from './learning';

describe('memory layout calculations', () => {
  it('aligns fields and reports padding and aggregate alignment', () => {
    expect(layoutBytes([{ size: 1, alignment: 1 }, { size: 4, alignment: 4 }, { size: 8, alignment: 8 }])).toEqual({
      fields: [{ offset: 0, size: 1, padding: 0 }, { offset: 4, size: 4, padding: 3 }, { offset: 8, size: 8, padding: 0 }],
      size: 16, alignment: 8, trailingPadding: 0,
    });
  });
});

describe('pointer arithmetic', () => {
  it('scales element movement by sizeof(T)', () => {
    expect(pointerArithmetic(3, 4, 0x2000)).toEqual({ address: 0x200c, elementOffset: 3, byteOffset: 12 });
  });
  it('allows a one-past position to be represented without dereferencing it', () => {
    expect(pointerArithmetic(5, 4).byteOffset).toBe(20);
  });
});

describe('quiz scoring', () => {
  it('counts correct answers and ignores unanswered items', () => {
    expect(quizScore([0, undefined, 2, 1], [0, 1, 2, 3])).toBe(2);
  });
});
