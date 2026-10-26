/** The /pc URL for a search and sort, built one way so each view has one URL. */
export function pcHref({ search, sort }: { search?: string; sort?: string }) {
  const params = new URLSearchParams();
  if (search) params.set('search', search);
  if (sort) params.set('sort', sort);
  const query = params.toString();
  return query ? `/pc?${query}` : '/pc';
}
