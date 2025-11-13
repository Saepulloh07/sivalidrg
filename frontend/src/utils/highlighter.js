/**
 * Highlight teks berdasarkan array ranges
 * @param {string} text - Teks lengkap dokumen
 * @param {Array} ranges - Array of {start: number, end: number, id?: string}
 * @returns {Array} Array of {text: string, highlighted: boolean, id?: string}
 */
export const highlightText = (text, ranges = []) => {
  if (!ranges || ranges.length === 0) {
    return [{ text, highlighted: false }];
  }

  // Sort ranges by start position
  const sortedRanges = [...ranges].sort((a, b) => a.start - b.start);

  const result = [];
  let currentPos = 0;

  sortedRanges.forEach((range) => {
    // Add non-highlighted text before this range
    if (currentPos < range.start) {
      result.push({
        text: text.substring(currentPos, range.start),
        highlighted: false,
      });
    }

    // Add highlighted text
    result.push({
      text: text.substring(range.start, range.end),
      highlighted: true,
      id: range.id || `highlight-${range.start}-${range.end}`,
    });

    currentPos = range.end;
  });

  // Add remaining text
  if (currentPos < text.length) {
    result.push({
      text: text.substring(currentPos),
      highlighted: false,
    });
  }

  return result;
};

/**
 * Scroll ke highlight tertentu dengan smooth animation
 * @param {string} highlightId - ID highlight element
 */
export const scrollToHighlight = (highlightId) => {
  const element = document.getElementById(highlightId);
  if (element) {
    element.scrollIntoView({ behavior: "smooth", block: "center" });

    // Flash effect with BPJS colors
    element.style.backgroundColor = "#FF6B35"; // Orange flash
    element.style.transition = "background-color 0.5s";

    setTimeout(() => {
      element.style.backgroundColor = "#fff59d";
    }, 500);
  }
};
