/**
 * Helper: clientForm.helper.js
 *
 * Course Pattern (Section 7):
 *   Pure utility functions for boundary-value string generation and text normalization,
 *   keeping test specs concise and self-documenting.
 */
export const repeatCharToLength = (prefix, targetLength, fillChar = 'x') => {
  if (prefix.length >= targetLength) {
    return prefix.slice(0, targetLength);
  }
  return prefix + fillChar.repeat(targetLength - prefix.length);
};
