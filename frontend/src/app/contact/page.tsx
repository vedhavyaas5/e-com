import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'

const contactMethods = [
  { Icon: Phone, value: '+91 80 4567 8910' },
  { Icon: Mail, value: 'support@nexcart.com' },
  { Icon: MapPin, value: 'MG Road, Bengaluru, Karnataka 560001' },
  { Icon: MessageCircle, value: 'AI support available 24/7' },
]

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-muted/40 py-10 dark:bg-gray-900">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:px-8">
        <section className="rounded-lg bg-primary p-8 text-primary-foreground shadow-sm">
          <p className="mb-3 text-sm font-medium uppercase tracking-wider text-primary-foreground/65">Contact</p>
          <h1 className="text-4xl font-bold">We are here to help.</h1>
          <p className="mt-4 text-primary-foreground/75">
            Reach us for orders, returns, delivery issues, seller queries, or marketplace partnerships.
          </p>

          <div className="mt-10 space-y-5">
            {contactMethods.map(({ Icon, value }) => (
              <div key={value} className="flex items-center gap-3">
                <div className="rounded-md bg-white/10 p-2">
                  <Icon className="h-5 w-5" />
                </div>
                <span>{value}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-lg bg-card p-8 shadow-sm ring-1 ring-border">
          <h2 className="text-2xl font-semibold">Send a message</h2>
          <form className="mt-6 grid gap-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input placeholder="Full name" />
              <Input placeholder="Mobile number" />
            </div>
            <Input type="email" placeholder="Email address" />
            <Input placeholder="Order ID, if any" />
            <Textarea placeholder="How can we help?" className="min-h-36" />
            <Button type="submit" className="w-full sm:w-auto">
              Submit enquiry
            </Button>
          </form>
        </section>
      </div>
    </main>
  )
}
