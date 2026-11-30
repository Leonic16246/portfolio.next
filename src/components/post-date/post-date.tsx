const formats = {
  short: { year: 'numeric', month: 'short', day: 'numeric' },
  numeric: { year: 'numeric', month: '2-digit', day: '2-digit' },
} satisfies Record<string, Intl.DateTimeFormatOptions>

interface PostDateProps {
  date: string
  format?: keyof typeof formats
  className?: string
}

/** A post's date and time in New Zealand time, the same for every reader. */
export default function PostDate({ date, format = 'numeric', className }: PostDateProps) {
  const value = new Date(date)
  // A malformed timestamp would make toISOString() throw and take the whole page down
  if (isNaN(value.getTime())) return null

  return (
    // toISOString: HTML allows at most 3 fractional-second digits, Supabase timestamps carry 6
    <time dateTime={value.toISOString()} className={className}>
      {/* en-NZ so the zone is labelled NZDT/NZST rather than GMT+13/GMT+12 */}
      {value.toLocaleString('en-NZ', {
        ...formats[format],
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
        timeZoneName: 'short',
        timeZone: 'Pacific/Auckland',
      })}
    </time>
  )
}
