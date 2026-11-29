// Helpers for boundary-length strings and text normalisation.
export const repeatCharToLength = (prefix, targetLength, fillChar = 'x') => {
  if (prefix.length >= targetLength) {
    return prefix.slice(0, targetLength);
  }
  return prefix + fillChar.repeat(targetLength - prefix.length);
};
