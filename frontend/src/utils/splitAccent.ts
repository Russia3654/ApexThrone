// Splits a title into [everything before the last word, the last word].
// The last word is shown in gold ("Rules & FAQ" -> "Rules &", "FAQ").
export function splitAccent(title: string): [string, string] {
  const trimmed = title.trim();
  const cut = trimmed.lastIndexOf(' ');
  if (cut === -1) return ['', trimmed];
  return [trimmed.slice(0, cut), trimmed.slice(cut + 1)];
}
