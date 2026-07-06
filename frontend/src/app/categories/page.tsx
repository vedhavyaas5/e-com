import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Grid3X3, Truck, WalletCards } from 'lucide-react'

import { CATEGORIES } from '@/constants'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export default function CategoriesPage() {
  return (
    <main className="min-h-screen bg-muted/40 py-10 dark:bg-gray-900">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <section className="mb-10 rounded-lg bg-card p-8 shadow-sm ring-1 ring-border">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="mb-3 inline-flex items-center rounded-md bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
                <Grid3X3 className="mr-2 h-4 w-4" />
                Shop by category
              </div>
              <h1 className="text-4xl font-bold text-foreground">Indian marketplace categories</h1>
              <p className="mt-3 max-w-2xl text-muted-foreground">
                Browse curated departments across everyday essentials, festive picks, electronics, fashion, home, and more.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm text-muted-foreground sm:grid-cols-2">
              <div className="rounded-md border bg-background p-3">
                <Truck className="mb-2 h-5 w-5 text-primary" />
                Fast local delivery
              </div>
              <div className="rounded-md border bg-background p-3">
                <WalletCards className="mb-2 h-5 w-5 text-primary" />
                UPI and COD ready
              </div>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((category) => (
            <Link key={category.id} href={`/categories/${category.slug}`}>
              <Card className="group h-full overflow-hidden border-border/70 shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl">
                <div className="relative aspect-[16/10] bg-muted">
                  <Image
                    src={category.image}
                    alt={category.name}
                    fill
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-black/5" />
                  <div className="absolute bottom-4 left-4 right-4">
                    <h2 className="text-2xl font-semibold text-white">{category.name}</h2>
                  </div>
                </div>
                <CardContent className="p-5">
                  <div className="mb-5 flex flex-wrap gap-2">
                    {category.subcategories.map((item) => (
                      <span key={item} className="rounded-md bg-secondary px-2.5 py-1 text-xs text-secondary-foreground">
                        {item}
                      </span>
                    ))}
                  </div>
                  <Button variant="outline" className="w-full justify-between">
                    Explore
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            </Link>
          ))}
        </section>
      </div>
    </main>
  )
}
