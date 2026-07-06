import Link from 'next/link'
import { BadgeCheck, MapPin, ShieldCheck, Sparkles } from 'lucide-react'

import { Button } from '@/components/ui/button'

const pillars = [
  {
    title: 'India-first operations',
    copy: 'Designed around Indian cities, local fulfilment, GST-aware pricing, and familiar payment methods.',
    Icon: MapPin,
  },
  {
    title: 'Trust-led shopping',
    copy: 'Clear order updates, secure checkout, and straightforward return support.',
    Icon: ShieldCheck,
  },
  {
    title: 'Useful AI assistance',
    copy: 'Recommendations and support that help shoppers decide faster without cluttering the interface.',
    Icon: BadgeCheck,
  },
]

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-background">
      <section className="bg-primary py-16 text-primary-foreground">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="mb-4 inline-flex items-center rounded-md bg-white/10 px-3 py-1 text-sm">
            <Sparkles className="mr-2 h-4 w-4" />
            About Nexcart
          </p>
          <h1 className="max-w-3xl text-5xl font-bold">A more polished way for India to shop online.</h1>
          <p className="mt-5 max-w-2xl text-lg text-primary-foreground/75">
            We combine curated commerce, local delivery intelligence, and AI assistance to help shoppers move from discovery to checkout with less friction.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-6 px-4 py-14 sm:px-6 lg:grid-cols-3 lg:px-8">
        {pillars.map(({ title, copy, Icon }) => (
          <div key={title} className="rounded-lg border bg-card p-6 shadow-sm">
            <Icon className="mb-5 h-8 w-8 text-primary" />
            <h2 className="text-xl font-semibold">{title}</h2>
            <p className="mt-3 text-muted-foreground">{copy}</p>
          </div>
        ))}
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="rounded-lg bg-muted p-8">
          <h2 className="text-3xl font-bold">Built for repeat shopping, not one-time browsing.</h2>
          <p className="mt-3 max-w-3xl text-muted-foreground">
            The product experience focuses on fast scanning, clean categories, responsive support, and predictable checkout for everyday Indian households.
          </p>
          <Button className="mt-6" asChild>
            <Link href="/products">Start shopping</Link>
          </Button>
        </div>
      </section>
    </main>
  )
}
