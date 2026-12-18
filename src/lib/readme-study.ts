/** Only use public README material. Never forward credentials to image hosts. */
export function readStudy(markdown: string, repo: string) {
  const text = markdown.slice(0, 120000).replace(/```[\s\S]*?```/g, '').replace(/<!--[\s\S]*?-->/g, '');
  const plain = (line: string) => line.replace(/<[^>]*>/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*_`]/g, '').replace(/^>\s*/, '').trim();
  const lines = text.split(/\r?\n/);
  const summary = lines.map(plain).find(line => /^[\p{L}]/u.test(line) && line.length >= 25 && !line.includes('://'))?.slice(0,240);
  const features: string[] = [];
  let collecting = false;
  for (const line of lines) {
    if (/^#{1,2} /.test(line)) collecting = false;
    if (/^#+ .*?(features|highlights|capabilities)/i.test(line)) collecting = true;
    if (collecting && /^\s*[-*+] /.test(line)) {
      const copy = plain(line.replace(/^\s*[-*+] /,''));
      if (copy && !copy.includes('://')) features.push(copy.slice(0,140));
      if (features.length === 5) break;
    }
  }
  const screenshots = [];
  const base = 'https://raw.githubusercontent.com/' + repo + '/HEAD/';
  for (const match of text.matchAll(/!\[([^\]]*)\]\(([^)]+)\)|<img\b[^>]*>/gi)) {
    const path = match[2] ?? match[0].match(/\bsrc=["']([^"']+)["']/i)?.[1];
    const caption = match[1] || match[0].match(/\balt=["']([^"']+)["']/i)?.[1];
    if (!path || !/\.(png|webp|jpe?g)$/i.test(path) || /logo|badge|icon|banner|avatar/i.test(path)) continue;
    try {
      const url = new URL(path.replace('https://github.com/' + repo + '/blob/', 'https://raw.githubusercontent.com/' + repo + '/'), base);
      if (!url.href.startsWith('https://raw.githubusercontent.com/' + repo + '/') &&
          !url.href.startsWith('https://github.com/user-attachments/assets/')) continue;
      const alt = caption || url.pathname.split('/').pop()!.split('.')[0].replace(/[-_]/g,' ');
      screenshots.push({ src:url.href, alt, backgroundSize:'cover', backgroundPosition:'top center' });
      if (screenshots.length === 6) break;
    } catch { continue; }
  }
  return { summary, features, screenshots };
}
