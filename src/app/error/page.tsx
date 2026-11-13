import Card from '@/components/card/card'
import Button from '@/components/button/button'

export default function ErrorPage() {
  return (
    <div className="flex flex-col items-center gap-8 content-width">

      {/* Error card */}
      <Card>
        <div className="flex flex-col">
          <h1 className="text-5xl md:text-7xl font-bold text-white/90">
            Oops!
          </h1>
          <h2 className="mt-4 text-base md:text-lg uppercase text-white/80">
            Something went wrong
          </h2>
          <h3 className="mt-4 text-lg md:text-xl text-white/80">
            We encountered an unexpected error while processing your request.
          </h3>
          <div className="mt-8 flex items-center gap-4">
            <Button href="/">
              Go Home
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
