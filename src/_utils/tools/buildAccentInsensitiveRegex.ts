export function buildAccentInsensitiveRegex(text: string = ''): string {
  if (!text || typeof text !== 'string') {
    return '';
  }

  const textWithoutSpaces = text.replace(/\s+/g, ' ').trim();
  const textLower = textWithoutSpaces.toLowerCase();
  const textDeburr = textLower
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  const newText = textDeburr
    .replace(/a/g, '[aáàäâ]')
    .replace(/e/g, '[eéëè]')
    .replace(/i/g, '[iíïì]')
    .replace(/o/g, '[oóöò]')
    .replace(/u/g, '[uüúù]')
    .replace(/n/g, '[nñ]')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');

  return newText;
}
