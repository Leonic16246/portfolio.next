import Link from 'next/link'
import type { ComponentProps } from 'react'

type InternalLinkProps = ComponentProps<typeof Link> & { href: string; external?: false }

/** Opens in a new tab as a plain <a>, so Next doesn't prefetch files or third-party URLs */
type ExternalLinkProps = ComponentProps<'a'> & { href: string; external: true }

type NativeButtonProps = ComponentProps<'button'> & { href?: undefined; external?: undefined }

/** Renders a link when given an href, otherwise a <button>. */
export default function Button(props: InternalLinkProps | ExternalLinkProps | NativeButtonProps) {
  if (props.external) {
    const { className, external, ...rest } = props
    return <a target="_blank" rel="noopener noreferrer" {...rest} className={['inline-flex items-center justify-center gap-2 text-center rounded-lg border-2 border-white/10 px-5 py-2.5 text-white/90 cursor-pointer transition not-disabled:hover:border-white/20 disabled:opacity-50 disabled:cursor-not-allowed', className].filter(Boolean).join(' ')} />
  }

  if (props.href !== undefined) {
    const { className, external, ...rest } = props
    return <Link {...rest} className={['inline-flex items-center justify-center gap-2 text-center rounded-lg border-2 border-white/10 px-5 py-2.5 text-white/90 cursor-pointer transition not-disabled:hover:border-white/20 disabled:opacity-50 disabled:cursor-not-allowed', className].filter(Boolean).join(' ')} />
  }

  const { className, type = 'button', ...rest } = props
  return <button type={type} {...rest} className={['inline-flex items-center justify-center gap-2 text-center rounded-lg border-2 border-white/10 px-5 py-2.5 text-white/90 cursor-pointer transition not-disabled:hover:border-white/20 disabled:opacity-50 disabled:cursor-not-allowed', className].filter(Boolean).join(' ')} />
}
