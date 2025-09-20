export type PostType = 'tutorial' | 'entrevista' | 'noticias' | 'opinion';
export type Locale = 'es' | 'en';

export const POST_TYPES: PostType[] = ['tutorial', 'entrevista', 'noticias', 'opinion'];

export const POST_TYPE_LABELS: Record<PostType, Record<Locale, string>> = {
  tutorial: {
    es: 'Tutorial',
    en: 'Tutorial'
  },
  entrevista: {
    es: 'Entrevista',
    en: 'Interview'
  },
  noticias: {
    es: 'Noticias',
    en: 'News'
  },
  opinion: {
    es: 'Opinión',
    en: 'Opinion'
  }
};

export function getPostTypeLabel(type: PostType, locale: Locale): string {
  return POST_TYPE_LABELS[type][locale];
}

export function getPostTypeOptions(locale: Locale): Array<{ value: PostType; label: string }> {
  return POST_TYPES.map(type => ({
    value: type,
    label: getPostTypeLabel(type, locale)
  }));
}