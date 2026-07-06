import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowRight } from 'lucide-react'

import { CATEGORIES } from '@/constants'
import { Button } from '@/components/ui/button'

interface CategoryDetailPageProps {
  params: {
    slug: string
  }
}

export default function CategoryDetailPage({ params }: CategoryDetailPageProps) {
  const category = CATEGORIES.find((item) => item.slug === params.slug)

  if (!category) {
    notFound()
  }

  return (
    <main className="min-h-screen bg-muted/40 py-10 dark:bg-gray-900">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Button variant="ghost" asChild className="mb-6">
          <Link href="/categories">
            <ArrowLeft className="mr-2 h-4 w-4" />
            All categories
          </Link>
        </Button>

        <section className="overflow-hidden rounded-lg bg-card shadow-sm ring-1 ring-border">
          <div className="grid lg:grid-cols-2">
            <div className="relative min-h-[320px]">
              <Image src={category.image} alt={category.name} fill className="object-cover" />
            </div>
            <div className="p-8 lg:p-12">
              <p className="mb-3 text-sm font-medium uppercase tracking-wider text-primary">Category</p>
              <h1 className="text-4xl font-bold text-foreground">{category.name}</h1>
              <p className="mt-4 text-muted-foreground">
                Explore handpicked products, India-friendly pricing, and delivery options for this department.
              </p>
              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                {category.subcategories.map((item) => (
                  <Link
                    key={item}
                    href={`/products?category=${encodeURIComponent(category.name)}&search=${encodeURIComponent(item)}`}
                    className="flex items-center justify-between rounded-md border bg-background px-4 py-3 text-sm font-medium transition-colors hover:border-primary hover:text-primary"
                  >
                    {item}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                ))}
              </div>
              <Button className="mt-8" asChild>
                <Link href={`/products?category=${encodeURIComponent(category.name)}`}>
                  View products
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}
