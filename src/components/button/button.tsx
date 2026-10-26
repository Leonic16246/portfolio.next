import Link from 'next/link'
import type { ComponentProps } from 'react'

const styles = 'inline-flex items-center justify-center gap-2 text-center rounded-lg border-2 border-white/10 px-5 py-2.5 text-white/90 transition hover:border-white/20 disabled:opacity-50 disabled:cursor-not-allowed'

type LinkProps = ComponentProps<typeof Link> & {
  href: string
  /** Opens in a new tab */
  external?: boolean
}

type NativeButtonProps = ComponentProps<'button'> & { href?: undefined }

/** Renders a Link when given an href, otherwise a <button>. */
export default function Button(props: LinkProps | NativeButtonProps) {
  if (props.href !== undefined) {
    const { className, external, ...rest } = props
    return (
      <Link
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        {...rest}
        className={[styles, className].filter(Boolean).join(' ')}
      />
    )
  }

  const { className, type = 'button', ...rest } = props
  return (
    <button
      type={type}
      {...rest}
      className={[styles, className].filter(Boolean).join(' ')}
    />
  )
}
