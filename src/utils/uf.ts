export interface BrazilianUf {
  code: string;
  name: string;
}

export const BRAZILIAN_UFS: readonly BrazilianUf[] = [
  { code: 'AC', name: 'Acre' },
  { code: 'AL', name: 'Alagoas' },
  { code: 'AP', name: 'Amapá' },
  { code: 'AM', name: 'Amazonas' },
  { code: 'BA', name: 'Bahia' },
  { code: 'CE', name: 'Ceará' },
  { code: 'DF', name: 'Distrito Federal' },
  { code: 'ES', name: 'Espírito Santo' },
  { code: 'GO', name: 'Goiás' },
  { code: 'MA', name: 'Maranhão' },
  { code: 'MT', name: 'Mato Grosso' },
  { code: 'MS', name: 'Mato Grosso do Sul' },
  { code: 'MG', name: 'Minas Gerais' },
  { code: 'PA', name: 'Pará' },
  { code: 'PB', name: 'Paraíba' },
  { code: 'PR', name: 'Paraná' },
  { code: 'PE', name: 'Pernambuco' },
  { code: 'PI', name: 'Piauí' },
  { code: 'RJ', name: 'Rio de Janeiro' },
  { code: 'RN', name: 'Rio Grande do Norte' },
  { code: 'RS', name: 'Rio Grande do Sul' },
  { code: 'RO', name: 'Rondônia' },
  { code: 'RR', name: 'Roraima' },
  { code: 'SC', name: 'Santa Catarina' },
  { code: 'SP', name: 'São Paulo' },
  { code: 'SE', name: 'Sergipe' },
  { code: 'TO', name: 'Tocantins' },
] as const;

export function normalizeUfSearchText(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function findBrazilianUfByCode(code: string): BrazilianUf | undefined {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return undefined;
  return BRAZILIAN_UFS.find((uf) => uf.code === normalized);
}

export function resolveBrazilianUfCode(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';

  const byCode = findBrazilianUfByCode(trimmed);
  if (byCode) return byCode.code;

  const normalizedInput = normalizeUfSearchText(trimmed);
  const byName = BRAZILIAN_UFS.find(
    (uf) => normalizeUfSearchText(uf.name) === normalizedInput
  );
  if (byName) return byName.code;

  return trimmed.toUpperCase();
}

export function filterBrazilianUfs(query: string): BrazilianUf[] {
  const normalizedQuery = normalizeUfSearchText(query);
  if (!normalizedQuery) {
    return [...BRAZILIAN_UFS];
  }

  const scored: Array<{ uf: BrazilianUf; score: number }> = [];

  for (const uf of BRAZILIAN_UFS) {
    const codeNorm = normalizeUfSearchText(uf.code);
    const nameNorm = normalizeUfSearchText(uf.name);
    const nameWords = nameNorm.split(/\s+/);

    if (codeNorm === normalizedQuery) {
      scored.push({ uf, score: 0 });
    } else if (codeNorm.startsWith(normalizedQuery)) {
      scored.push({ uf, score: 1 });
    } else if (nameNorm.startsWith(normalizedQuery)) {
      scored.push({ uf, score: 2 });
    } else if (nameWords.some((word) => word.startsWith(normalizedQuery))) {
      scored.push({ uf, score: 3 });
    } else if (codeNorm.includes(normalizedQuery) || nameNorm.includes(normalizedQuery)) {
      scored.push({ uf, score: 4 });
    }
  }

  scored.sort((a, b) => a.score - b.score || a.uf.code.localeCompare(b.uf.code));
  return scored.map((item) => item.uf);
}
