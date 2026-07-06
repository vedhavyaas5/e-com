'use client'

import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { useDispatch, useSelector } from 'react-redux'
import { Heart, ShoppingCart, Star, Eye } from 'lucide-react'

import { Product } from '@/types'
import { RootState } from '@/store'
import { addToCart } from '@/store/slices/cartSlice'
import { toggleWishlist } from '@/store/slices/wishlistSlice'
import { addNotification } from '@/store/slices/uiSlice'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { formatPrice, calculateDiscount } from '@/lib/utils'

interface ProductCardProps {
  product: Product
  className?: string
  showQuickActions?: boolean
}

const ProductCard: React.FC<ProductCardProps> = ({ 
  product, 
  className = '',
  showQuickActions = true 
}) => {
  const dispatch = useDispatch()
  const { items: wishlistItems } = useSelector((state: RootState) => state.wishlist)
  
  const isInWishlist = wishlistItems.some(item => item.productId === product.id)
  const discount = product.originalPrice 
    ? calculateDiscount(product.originalPrice, product.price)
    : 0

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    if (product.stock <= 0) {
      dispatch(addNotification({
        type: 'error',
        message: 'This product is out of stock'
      }))
      return
    }

    dispatch(addToCart({
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity: 1,
      image: product.images[0],
    }))

    dispatch(addNotification({
      type: 'success',
      message: `${product.name} added to cart`
    }))
  }

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    dispatch(toggleWishlist({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.images[0],
      isInStock: product.stock > 0,
    }))

    dispatch(addNotification({
      type: 'success',
      message: isInWishlist 
        ? `${product.name} removed from wishlist`
        : `${product.name} added to wishlist`
    }))
  }

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className={`group relative bg-white dark:bg-gray-800 rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-200 dark:border-gray-700 overflow-hidden flex flex-col ${className}`}
    >
      <Link href={`/products/${product.id}`} className="absolute inset-0 z-0">
        <span className="sr-only">View {product.name}</span>
      </Link>

      {/* Image Container */}
      <div className="relative aspect-square overflow-hidden bg-gray-100 dark:bg-gray-700">
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
          
          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col space-y-2">
            {discount > 0 && (
              <Badge className="bg-red-500 text-white">
                -{discount}%
              </Badge>
            )}
            {product.stock <= 0 && (
              <Badge variant="destructive">
                Out of Stock
              </Badge>
            )}
            {product.stock > 0 && product.stock <= 10 && (
              <Badge className="bg-orange-500 text-white">
                Low Stock
              </Badge>
            )}
          </div>

          {/* Quick Actions */}
          {showQuickActions && (
            <div className="absolute top-3 right-3 flex flex-col space-y-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10 pointer-events-auto">
              <Button
                variant="secondary"
                size="icon"
                className="h-8 w-8 rounded-full bg-white/90 hover:bg-white shadow-sm"
                onClick={handleToggleWishlist}
              >
                <Heart 
                  className={`h-4 w-4 ${
                    isInWishlist 
                      ? 'fill-red-500 text-red-500' 
                      : 'text-gray-600'
                  }`} 
                />
              </Button>
              
              <Button
                variant="secondary"
                size="icon"
                className="h-8 w-8 rounded-full bg-white/90 hover:bg-white shadow-sm"
                asChild
              >
                <Link href={`/products/${product.id}`}>
                  <Eye className="h-4 w-4 text-gray-600" />
                </Link>
              </Button>
            </div>
          )}

          {/* Hover Overlay */}
          <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none" />
        </div>

        {/* Content */}
        <div className="p-4 relative z-10 pointer-events-none">
          {/* Category & Brand */}
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-primary dark:text-primary font-medium">
              {product.category}
            </span>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {product.brand}
            </span>
          </div>

          {/* Title */}
          <h3 className="font-semibold text-gray-900 dark:text-white mb-2 line-clamp-2 group-hover:text-primary dark:group-hover:text-primary transition-colors">
            {product.name}
          </h3>

          {/* Rating */}
          <div className="flex items-center mb-3">
            <div className="flex items-center">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`h-3 w-3 ${
                    i < Math.floor(product.rating)
                      ? 'text-yellow-400 fill-current'
                      : 'text-gray-300 dark:text-gray-600'
                  }`}
                />
              ))}
            </div>
            <span className="ml-2 text-xs text-gray-500 dark:text-gray-400">
              {product.rating} ({product.reviewCount})
            </span>
          </div>

          {/* Price */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <span className="font-bold text-lg text-gray-900 dark:text-white">
                {formatPrice(product.price)}
              </span>
              {product.originalPrice && (
                <span className="text-sm text-gray-500 dark:text-gray-400 line-through">
                  {formatPrice(product.originalPrice)}
                </span>
              )}
            </div>
          </div>

          {/* Add to Cart Button */}
          {showQuickActions && (
            <Button
              onClick={handleAddToCart}
              disabled={product.stock <= 0}
              className="w-full relative z-10 pointer-events-auto bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {product.stock <= 0 ? (
                'Out of Stock'
              ) : (
                <>
                  <ShoppingCart className="h-4 w-4 mr-2" />
                  Add to Cart
                </>
              )}
            </Button>
          )}
        </div>
    </motion.div>
  )
}

export default ProductCard