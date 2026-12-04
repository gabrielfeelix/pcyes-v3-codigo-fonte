/* Data de nascimento: o Termo de Uso exige 18 anos para ter conta e comprar.
   Digitada como dd/mm/aaaa; guardada como aaaa-mm-dd, o formato do campo
   `dob` do cliente no Magento. É autodeclaração: não há como conferir. */

export const MIN_AGE = 18;
export const UNDERAGE_MSG =
  "É necessário ter 18 anos ou mais para realizar compras. Caso seja menor de idade, solicite que um responsável finalize a compra com a própria conta.";
export const AGE_HINT = "Compras permitidas apenas para maiores de 18 anos.";

/** Formata progressivamente enquanto digita: dd/mm/aaaa */
export function formatBirthdate(value: string): string {
  const d = value.replace(/\D/g, "").slice(0, 8);
  if (d.length > 4) return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
  if (d.length > 2) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return d;
}

/** dd/mm/aaaa -> aaaa-mm-dd, ou null se a data não existe ou é absurda. */
export function birthdateToIso(value: string): string | null {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
  if (!m) return null;
  const [, dd, mm, yyyy] = m;
  const day = +dd, month = +mm, year = +yyyy;
  const dt = new Date(year, month - 1, day);
  if (dt.getFullYear() !== year || dt.getMonth() !== month - 1 || dt.getDate() !== day) return null;
  const now = new Date();
  if (dt > now || year < now.getFullYear() - 120) return null;
  return `${yyyy}-${mm}-${dd}`;
}

/** aaaa-mm-dd -> dd/mm/aaaa, para preencher o campo com o que a conta já tem. */
export function isoToBirthdate(iso?: string): string {
  const m = iso ? /^(\d{4})-(\d{2})-(\d{2})/.exec(iso) : null;
  return m ? `${m[3]}/${m[2]}/${m[1]}` : "";
}

export function ageFromIso(iso: string, today = new Date()): number {
  const [y, m, d] = iso.split("-").map(Number);
  let age = today.getFullYear() - y;
  if (today.getMonth() + 1 < m || (today.getMonth() + 1 === m && today.getDate() < d)) age--;
  return age;
}

export type BirthdateIssue = "empty" | "incomplete" | "invalid" | "underage" | null;

export function birthdateIssue(value: string): BirthdateIssue {
  if (!value) return "empty";
  if (value.length < 10) return "incomplete";
  const iso = birthdateToIso(value);
  if (!iso) return "invalid";
  return ageFromIso(iso) < MIN_AGE ? "underage" : null;
}
