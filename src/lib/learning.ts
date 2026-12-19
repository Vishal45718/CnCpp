export function layoutBytes(fields: Array<{ size: number; alignment: number }>) {
  let offset = 0;
  const result: Array<{ offset: number; size: number; padding: number }> = [];
  for (const field of fields) {
    const padding = (field.alignment - (offset % field.alignment)) % field.alignment;
    offset += padding;
    result.push({ offset, size: field.size, padding });
    offset += field.size;
  }
  const alignment = Math.max(1, ...fields.map(field => field.alignment));
  const trailingPadding = (alignment - (offset % alignment)) % alignment;
  return { fields: result, size: offset + trailingPadding, alignment, trailingPadding };
}

export function pointerArithmetic(index: number, stepBytes: number, base = 0x2000) {
  return { address: base + index * stepBytes, elementOffset: index, byteOffset: index * stepBytes };
}

export function quizScore(answers: Array<number | undefined>, key: number[]) {
  return answers.reduce((score, answer, index) => score + Number(answer === key[index]), 0);
}
