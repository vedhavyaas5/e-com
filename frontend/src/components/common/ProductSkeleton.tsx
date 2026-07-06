'use client'

import React from 'react'
import { Card } from '@/components/ui/card'

interface ProductSkeletonProps {
  count?: number
  variant?: 'grid' | 'list'
}

const ProductSkeleton: React.FC<ProductSkeletonProps> = ({ 
  count = 4,
  variant = 'grid' 
}) => {
  if (variant === 'list') {
    return (
      <div className="space-y-4">
        {[...Array(count)].map((_, i) => (
          <Card key={i} className="p-4 flex gap-4 animate-pulse">
            <div className="w-32 h-32 bg-gray-300 dark:bg-gray-700 rounded-lg flex-shrink-0" />
            <div className="flex-1 space-y-3">
              <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-3/4" />
              <div className="h-3 bg-gray-300 dark:bg-gray-700 rounded w-full" />
              <div className="h-3 bg-gray-300 dark:bg-gray-700 rounded w-5/6" />
              <div className="flex items-center justify-between mt-4">
                <div className="h-6 bg-gray-300 dark:bg-gray-700 rounded w-24" />
                <div className="h-10 bg-gray-300 dark:bg-gray-700 rounded w-28" />
              </div>
            </div>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {[...Array(count)].map((_, i) => (
        <Card key={i} className="overflow-hidden animate-pulse">
          <div className="aspect-square bg-gray-300 dark:bg-gray-700" />
          <div className="p-4 space-y-3">
            <div className="h-3 bg-gray-300 dark:bg-gray-700 rounded w-1/3" />
            <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-full" />
            <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-4/5" />
            <div className="flex items-center gap-2">
              <div className="h-3 w-16 bg-gray-300 dark:bg-gray-700 rounded" />
              <div className="h-3 w-12 bg-gray-300 dark:bg-gray-700 rounded" />
            </div>
            <div className="flex items-center justify-between">
              <div className="h-6 bg-gray-300 dark:bg-gray-700 rounded w-20" />
              <div className="h-6 bg-gray-300 dark:bg-gray-700 rounded w-16" />
            </div>
            <div className="h-10 bg-gray-300 dark:bg-gray-700 rounded w-full" />
          </div>
        </Card>
      ))}
    </div>
  )
}

export default ProductSkeleton
