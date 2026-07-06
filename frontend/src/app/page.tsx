'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { 
  ArrowRight, 
  Star, 
  TrendingUp, 
  Gift, 
  Shield, 
  Truck, 
  HeadphonesIcon,
  Zap,
  Sparkles,
  ChevronRight,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import ProductCard from '@/components/common/ProductCard'
import { mainApi } from '@/services/mainApi'
import { CATEGORIES, TESTIMONIALS } from '@/constants'
import Link from 'next/link'
import Image from 'next/image'

const HomePage = () => {
  // Fetch products for homepage sections
  const { data: products = [], isLoading } = useQuery({
    queryKey: ['products'],
    queryFn: () => mainApi.getProducts({ limit: 20 }),
  })

  // Fetch trending products
  const { data: trendingData = [] } = useQuery({
    queryKey: ['trending-products'],
    queryFn: () => mainApi.getTrendingProducts(8),
  })

  // Fetch deals
  const { data: dealsData = [] } = useQuery({
    queryKey: ['deals'],
    queryFn: () => mainApi.getDeals(8),
  })

  const featuredProducts = products.slice(0, 4)
  const trendingProducts = trendingData.length > 0 ? trendingData : products.slice(1, 5)
  const newArrivals = products.slice(2, 6)
  const todayDeals = dealsData.length > 0 ? dealsData : products.slice(3, 7)

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative hero-overlay overflow-hidden">
        <div className="absolute inset-0 bg-black/20" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="text-white"
            >
              <Badge className="mb-4 bg-white/15 text-white border-white/30">
                <Sparkles className="h-3 w-3 mr-1" />
                Built for Indian shoppers
              </Badge>
              
              <h1 className="text-5xl lg:text-7xl font-bold mb-6 leading-tight">
                Premium shopping, tuned for{' '}
                <span className="gradient-text">
                  India
                </span>
              </h1>
              
              <p className="text-xl lg:text-2xl mb-8 text-primary-foreground/80 leading-relaxed">
                Discover curated products across mobiles, fashion, home, beauty, and books with INR pricing, UPI-ready checkout, and practical AI assistance.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  size="lg"
                  className="bg-background text-primary hover:bg-muted text-lg px-8 py-4 h-auto"
                  asChild
                >
                  <Link href="/products">
                    Shop Now
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                
                <Button 
                  size="lg"
                  variant="outline"
                  className="border-white text-white hover:bg-background hover:text-primary text-lg px-8 py-4 h-auto"
                  asChild
                >
                  <Link href="/about">
                    Learn More
                  </Link>
                </Button>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-8 mt-12">
                <div>
                  <div className="text-3xl font-bold">25K+</div>
                  <div className="text-primary-foreground/60 text-sm">Indian Customers</div>
                </div>
                <div>
                  <div className="text-3xl font-bold">120+</div>
                  <div className="text-primary-foreground/60 text-sm">Cities Served</div>
                </div>
                <div>
                  <div className="text-3xl font-bold">UPI</div>
                  <div className="text-primary-foreground/60 text-sm">Payments Ready</div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative"
            >
              <div className="rounded-lg border border-white/15 bg-white/10 p-6 shadow-2xl backdrop-blur-md">
                <div className="flex items-center justify-between border-b border-white/15 pb-5">
                  <div>
                    <p className="text-sm text-white/60">Today's operations</p>
                    <h2 className="mt-1 text-2xl font-semibold text-white">India marketplace</h2>
                  </div>
                  <div className="rounded-md bg-accent px-3 py-2 text-sm font-semibold text-accent-foreground">
                    Live
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 py-6">
                  {[
                    ['Rs. 18.4L', 'GMV today'],
                    ['98.2%', 'On-time dispatch'],
                    ['42 min', 'Avg. support SLA'],
                    ['4.8/5', 'Customer rating'],
                  ].map(([value, label]) => (
                    <div key={label} className="rounded-md border border-white/10 bg-black/15 p-4">
                      <div className="text-2xl font-bold text-white">{value}</div>
                      <div className="mt-1 text-sm text-white/60">{label}</div>
                    </div>
                  ))}
                </div>

                <div className="space-y-3">
                  {[
                    ['Bengaluru', 'Same-day eligible'],
                    ['Mumbai', 'Festive offer active'],
                    ['Delhi NCR', 'High demand: electronics'],
                  ].map(([city, status]) => (
                    <div key={city} className="flex items-center justify-between rounded-md bg-white/10 px-4 py-3">
                      <span className="font-medium text-white">{city}</span>
                      <span className="text-sm text-white/65">{status}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Why Choose Nexcart?
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
              A refined shopping experience for India, from discovery to doorstep.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: Zap,
                title: 'AI Assistant',
                description: 'Get instant help with product recommendations, order tracking, and more.',
                color: 'text-primary',
                bg: 'bg-primary/10 dark:bg-primary/20',
              },
              {
                icon: Truck,
                title: 'Free Shipping',
                description: 'Enjoy free shipping on orders over Rs. 999 with fast local delivery.',
                color: 'text-blue-600',
                bg: 'bg-blue-100 dark:bg-blue-900/20',
              },
              {
                icon: Shield,
                title: 'Secure Payment',
                description: 'Pay securely with UPI, cards, wallets, or cash on delivery.',
                color: 'text-green-600',
                bg: 'bg-green-100 dark:bg-green-900/20',
              },
              {
                icon: HeadphonesIcon,
                title: '24/7 Support',
                description: 'Round-the-clock assistance for delivery, returns, refunds, and product discovery.',
                color: 'text-accent',
                bg: 'bg-accent/10 dark:bg-accent/20',
              },
            ].map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ scale: 1.05 }}
              >
                <Card className="h-full text-center border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                  <CardContent className="p-8">
                    <div className={`w-16 h-16 ${feature.bg} rounded-full flex items-center justify-center mx-auto mb-6`}>
                      <feature.icon className={`h-8 w-8 ${feature.color}`} />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                      {feature.title}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-20 bg-gray-50 dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Shop by Category
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-400">
              Discover amazing products across all categories
            </p>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {CATEGORIES.map((category, index) => (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ scale: 1.05 }}
              >
                <Link href={`/categories/${category.slug}`}>
                  <Card className="group cursor-pointer border-0 shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden">
                    <div className="aspect-square relative">
                      <Image
                        src={category.image}
                        alt={category.name}
                        fill
                        className="object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors duration-300" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-center text-white">
                          <h3 className="font-bold text-lg mb-1">{category.name}</h3>
                          <p className="text-sm opacity-90">
                            {category.subcategories?.length || 0} items
                          </p>
                        </div>
                      </div>
                    </div>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-20 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="flex items-center justify-between mb-12"
          >
            <div>
              <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
                Featured Products
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-400">
                Handpicked products just for you
              </p>
            </div>
            <Button variant="outline" asChild>
              <Link href="/products">
                View All
                <ChevronRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </motion.div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="bg-gray-300 dark:bg-gray-700 aspect-square rounded-lg mb-4" />
                  <div className="bg-gray-300 dark:bg-gray-700 h-4 rounded mb-2" />
                  <div className="bg-gray-300 dark:bg-gray-700 h-4 rounded w-2/3" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {featuredProducts.map((product, index) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  viewport={{ once: true }}
                >
                  <ProductCard product={product} />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Trending Products */}
      <section className="py-20 bg-gray-50 dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="flex items-center justify-between mb-12"
          >
            <div>
              <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
                <TrendingUp className="inline-block h-8 w-8 mr-2 text-primary" />
                Trending Now
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-400">
                Hot products everyone is buying
              </p>
            </div>
            <Button variant="outline" asChild>
              <Link href="/products?sort=trending">
                View All
                <ChevronRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {trendingProducts.map((product, index) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <ProductCard product={product} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Today's Deals */}
      <section className="py-20 bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="flex items-center justify-between mb-12"
          >
            <div>
              <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
                <Gift className="inline-block h-8 w-8 mr-2 text-red-600" />
                Today's Deals
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-400">
                Limited time offers with amazing discounts
              </p>
            </div>
            <Button variant="outline" asChild>
              <Link href="/products?deals=true">
                View All Deals
                <ChevronRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {todayDeals.map((product, index) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <ProductCard product={product} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-gray-50 dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
              What Our Customers Say
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-400">
              Real reviews from real customers
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {TESTIMONIALS.map((testimonial, index) => (
              <motion.div
                key={testimonial.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Card className="h-full border-0 shadow-lg">
                  <CardContent className="p-8">
                    <div className="flex items-center mb-4">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <Star key={i} className="h-5 w-5 text-yellow-400 fill-current" />
                      ))}
                    </div>
                    <p className="text-gray-600 dark:text-gray-400 mb-6 italic">
                      "{testimonial.comment}"
                    </p>
                    <div className="flex items-center">
                      <Image
                        src={testimonial.avatar}
                        alt={testimonial.name}
                        width={48}
                        height={48}
                        className="rounded-full mr-4"
                      />
                      <div>
                        <h4 className="font-semibold text-gray-900 dark:text-white">
                          {testimonial.name}
                        </h4>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          Purchased: {testimonial.product}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary to-accent">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl font-bold text-white mb-6">
              Ready for a Smarter Indian Marketplace?
            </h2>
            <p className="text-xl text-primary-foreground/80 mb-8">
              Join shoppers across India and discover a cleaner, faster way to buy online.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg"
                className="bg-background text-primary hover:bg-muted text-lg px-8 py-4 h-auto"
                asChild
              >
                <Link href="/products">
                  Start Shopping Now
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button 
                size="lg"
                variant="outline"
                className="border-white text-white hover:bg-background hover:text-primary text-lg px-8 py-4 h-auto"
                asChild
              >
                <Link href="/auth/register">
                  Create Account
                </Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  )
}

export default HomePage
