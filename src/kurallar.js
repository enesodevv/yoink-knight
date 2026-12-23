// Saf kurallar: sunucu ve testler aynı dosyayı kullanır
const GUN = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit' });
export const dayKey = (now = Date.now(), back = 0) => GUN.format(now - back * 864e5);

const YASAK = ['orospu', 'siktir', 'amcık', 'yarrak', 'pezevenk', 'fuck', 'nigger', 'hitler'];
export function cleanName(v) {
  if (typeof v !== 'string') return null;
  const name = v.normalize('NFKC').replace(/\s+/g, ' ').trim();
  if (!/^[\p{L}\p{N} _.-]{2,16}$/u.test(name) || !/[\p{L}\p{N}]/u.test(name)) return null;
  const key = name.toLocaleLowerCase('tr');
  return YASAK.some(y => key.replace(/[ _.-]/g, '').includes(y)) ? null : { name, key };
}

const int = (v, max) => Number.isInteger(v) && v >= 0 && v <= max;
/** Sonuç bu sürede ve bu dalgada alınabilir mi? Hileyi bitirmez, imkânsız puanları eler. */
export function plausible({ score, wave, catches }, seconds) {
  if (!int(score, 5e6) || !int(wave, 2000) || !int(catches, 1e5) || score < 1 || wave < 1 || score % 5) return false;
  if (seconds < (wave - 1) * 1.5 || catches > seconds * 3 + 3) return false;
  const enemies = wave * (wave > 24 ? 11 : 8), bosses = Math.floor(wave / 6);
  return score <= enemies * 100 + bosses * 2000 + catches * 50;
}
