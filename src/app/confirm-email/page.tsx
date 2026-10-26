import Card from '@/components/card/card'
import Link from 'next/link'

export default function ConfirmEmail() {
  return (
    <div className="min-h-screen py-8">

      <div className="flex flex-col items-center gap-8 content-width">

        {/* Confirmation card */}
        <Card>
          <div className="flex flex-col">
            <p className="text-5xl md:text-7xl font-light text-white/80">Check your</p>
            <h1 className="text-5xl md:text-7xl font-bold text-white/90">Inbox</h1>
            <h2 className="mt-4 font-geist-mono text-base md:text-lg uppercase text-white/70">
              Confirmation sent
            </h2>
            <h3 className="mt-4 text-lg md:text-xl text-white/80">
              We&apos;ve sent you a confirmation email. Follow the link inside to activate
              your account, then log in.
            </h3>
            <div className="mt-8 flex items-center gap-4">
              <Link
                href="/login"
                className="rounded-full border-2 bg-white/90 px-6 py-2.5 text-center text-black transition hover:bg-white/75 active:scale-95"
              >
                Login
              </Link>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
