import Link from 'next/link'
import { Gift, Sparkles, Truck } from 'lucide-react'

import { Button } from '@/components/ui/button'

const offers = [
  { code: 'INDIA999', detail: 'Free shipping over Rs. 999', Icon: Truck },
  { code: 'FESTIVE10', detail: '10% off selected fashion and home picks', Icon: Gift },
  { code: 'UPI50', detail: 'Extra Rs. 50 off on prepaid UPI orders', Icon: Sparkles },
]

export default function OffersPage() {
  return (
    <main className="min-h-screen bg-muted/40 py-10 dark:bg-gray-900">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <section className="mb-8 rounded-lg bg-card p-8 shadow-sm ring-1 ring-border">
          <h1 className="text-4xl font-bold">Offers for India</h1>
          <p className="mt-3 text-muted-foreground">Use active coupons at checkout on eligible products.</p>
        </section>
        <section className="grid gap-6 md:grid-cols-3">
          {offers.map(({ code, detail, Icon }) => (
            <div key={code} className="rounded-lg border bg-card p-6 shadow-sm">
              <Icon className="mb-5 h-8 w-8 text-primary" />
              <div className="mb-3 inline-flex rounded-md bg-accent px-3 py-1 font-semibold text-accent-foreground">
                {code}
              </div>
              <p className="text-muted-foreground">{detail}</p>
            </div>
          ))}
        </section>
        <Button className="mt-8" asChild>
          <Link href="/products">Shop eligible products</Link>
        </Button>
      </div>
    </main>
  )
}
