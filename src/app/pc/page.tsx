import Link from 'next/link';
import PCSearch from './PCSearch';
import { pcHref } from './pc-href';
import Card from '@/components/card/card';
import { getPCList } from '@/lib/pc';

type SortDirection = 'ascending' | 'descending' | 'none';

function sortDirection(field: string, currentSort?: string): SortDirection {
  if (currentSort === field) return 'ascending';
  if (currentSort === `-${field}`) return 'descending';
  return 'none';
}

function SortLink({
  label,
  field,
  currentSort,
  search,
}: {
  label: string;
  field: string;
  currentSort?: string;
  search?: string;
}) {
  const direction = sortDirection(field, currentSort);
  const isAsc = direction === 'ascending';
  const isDesc = direction === 'descending';
  const nextSort = isAsc ? `-${field}` : field;

  return (
    <Link
      href={pcHref({ search, sort: nextSort })}
      // py-3/-my-3 grows the tap target to 44px without changing the header row's height
      className="inline-flex items-center gap-1 py-3 -my-3 hover:text-white/80 transition-colors"
    >
      {label}
      {/* The current direction is announced by aria-sort on the <th>; this says what clicking does */}
      <span className="sr-only">, sort {isAsc ? 'descending' : 'ascending'}</span>
      <span aria-hidden="true" className="flex flex-col text-[8px]">
        {/* Fixed 8px rows keep the arrows stacked tight; a text-[8px] line box would be taller */}
        <span className={`flex h-2 items-center ${isAsc ? 'text-white/80' : 'text-white/40'}`}>▲</span>
        <span className={`flex h-2 items-center ${isDesc ? 'text-white/80' : 'text-white/40'}`}>▼</span>
      </span>
    </Link>
  );
}

/** A repeated key (?sort=a&sort=b) arrives as an array; use the first value. */
function first(value?: string | string[]) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function PC({
  searchParams,
}: {
  searchParams: Promise<{ sort?: string | string[]; search?: string | string[] }>;
}) {
  const params = await searchParams;
  const sort = first(params.sort);
  const search = first(params.search);
  const data = await getPCList(search);
  const failed = data === null;

  const sorted = [...(data ?? [])].sort((a, b) => {
    if (sort === 'name') return (a.name || '').localeCompare(b.name || '');
    if (sort === '-name') return (b.name || '').localeCompare(a.name || '');
    return a.pcId - b.pcId;
  });

  return (
    <div className="min-h-screen py-8">

      <div className="flex flex-col items-center gap-8 content-width">

        {/* Header card */}
        <Card>
          <p className="text-5xl md:text-8xl font-light text-white/80">PC</p>
          <h1 className="text-5xl md:text-8xl font-bold text-white/90">Builds</h1>
          <p className="mt-4 font-geist-mono text-base md:text-lg uppercase text-white/70">
            {failed ? 'Unavailable' : `${sorted.length} build${sorted.length !== 1 ? 's' : ''}`}
          </p>
        </Card>

        {/* Search */}
        <div className="w-full">
          <PCSearch search={search} sort={sort} />
        </div>

        {/* Results */}
        {failed ? (
          <Card>
            <p className="font-geist-mono text-sm uppercase text-white/50">
              Failed to load PC data
            </p>
          </Card>
        ) : sorted.length > 0 ? (
          <Card>

            {/* Table, once the container reaches its widest step */}
            <div className="hidden min-[1069px]:block overflow-x-auto">
              <table className="w-full table-fixed">
                <thead>
                  <tr className="border-b border-white/10">
                    <th
                      aria-sort={sortDirection('name', sort)}
                      className="w-[28%] py-4 pr-6 text-left font-geist-mono text-sm uppercase text-white/70"
                    >
                      <SortLink label="Name" field="name" currentSort={sort} search={search} />
                    </th>
                    {['CPU', 'GPU', 'Note'].map((col) => (
                      <th key={col} className="w-[24%] py-4 pr-6 last:pr-0 text-left font-geist-mono text-sm uppercase text-white/70">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sorted.map((item) => (
                    <tr key={item.pcId} className="border-b border-white/10 last:border-b-0">
                      <td className="py-4 pr-6 text-base md:text-lg text-white/90 break-words">
                        <Link href={`/pc/${item.pcId}`} className="hover:text-white transition-colors">
                          {item.name || '—'}
                        </Link>
                      </td>
                      <td className="py-4 pr-6 text-base md:text-lg text-white/80 break-words">{item.cpu || '—'}</td>
                      <td className="py-4 pr-6 text-base md:text-lg text-white/80 break-words">{item.gpu || '—'}</td>
                      <td className="py-4 text-base md:text-lg text-white/80 break-words">{item.note || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Stacked rows for the narrower container steps */}
            <div className="min-[1069px]:hidden space-y-6">
              {sorted.map((item) => (
                <Link
                  key={item.pcId}
                  href={`/pc/${item.pcId}`}
                  className="block border-l border-white/10 pl-5 hover:border-white/25 transition-colors"
                >
                  <p className="text-2xl text-white/90 font-semibold">{item.name || 'Unnamed'}</p>
                  {[
                    { label: 'CPU', value: item.cpu },
                    { label: 'GPU', value: item.gpu },
                    { label: 'Note', value: item.note },
                  ].map(({ label, value }) => (
                    <p key={label} className="mt-1 font-geist-mono text-sm uppercase text-white/70 break-words">
                      {label}: <span className="text-white/80">{value || '—'}</span>
                    </p>
                  ))}
                </Link>
              ))}
            </div>

          </Card>
        ) : (
          <Card>
            <p className="font-geist-mono text-sm uppercase text-white/50">
              {search ? `No results for "${search}"` : 'No PC builds found'}
            </p>
          </Card>
        )}

      </div>
    </div>
  );
}
