// Stored values are shared by old posts and the editor. Only labels change with locale.
export const categories = [
  { value: 'tecnologia', en: 'Technology', es: 'Tecnología', fr: 'Technologie' },
  { value: 'programacion', en: 'Programming', es: 'Programación', fr: 'Programmation' },
  { value: 'diseño', en: 'Design', es: 'Diseño', fr: 'Design' },
  { value: 'educacion', en: 'Education', es: 'Educación', fr: 'Éducation' }
];

export function fold(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
}

const aliases = new Map(categories.flatMap(category =>
  Object.values(category).map(label => [fold(label), category] as const)));

export function categoryLabel(name: string, lang: string): string {
  const category = aliases.get(fold(name));
  return category?.[lang === 'fr' || lang === 'es' ? lang : 'en'] ?? name;
}

export function categoryKey(name: string): string {
  return fold(aliases.get(fold(name))?.value ?? name);
}

export function categoryTerms(name: string): string {
  const category = aliases.get(fold(name));
  return category ? Object.values(category).join(' ') : name;
}
