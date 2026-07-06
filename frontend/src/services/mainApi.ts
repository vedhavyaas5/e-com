import { genericApi } from './api'
import { API_ENDPOINTS } from '@/constants'
import { Product, Order, Review } from '@/types'

const BASE_URL = API_ENDPOINTS.MAIN_API.BASE_URL

interface SearchSuggestionResponse {
  suggestions: SearchSuggestion[]
}

interface ApiProduct {
  id: string
  name: string
  description: string
  price: number
  original_price?: number
  category: string
  brand: string
  sku: string
  tags: string[]
  images: string[]
  specifications: Record<string, string>
  features: string[]
  stock: number
  is_active: boolean
  rating: number
  review_count: number
  created_at: string
  updated_at: string
}

interface SearchSuggestion {
  id: string
  name: string
  category: string
  brand: string
  price: number
  rating: number
  images: string
  stock: number
}

const API_BASE_URL = BASE_URL

function resolveImageUrl(image: string): string {
  if (!image) return 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=500&h=500&fit=crop'
  if (image.startsWith('/uploads')) return `${API_BASE_URL}${image}`
  return image
}

function normalizeProduct(product: ApiProduct): Product {
  return {
    id: product.id,
    name: product.name,
    description: product.description,
    price: product.price,
    originalPrice: product.original_price,
    images: product.images.map(resolveImageUrl),
    category: product.category,
    brand: product.brand,
    rating: product.rating,
    reviewCount: product.review_count,
    stock: product.stock,
    sku: product.sku,
    tags: product.tags,
    specifications: product.specifications,
    features: product.features,
    isActive: product.is_active,
    createdAt: product.created_at,
    updatedAt: product.updated_at,
  }
}

class MainApiService {
  // Products
  async getProducts(params?: {
    skip?: number
    limit?: number
    category?: string
    brand?: string
    min_price?: number
    max_price?: number
    search?: string
    sort_by?: string
    sort_order?: string
    in_stock?: boolean
  }) {
    const queryParams = new URLSearchParams()
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          queryParams.append(key, value.toString())
        }
      })
    }
    const url = `${BASE_URL}${API_ENDPOINTS.MAIN_API.PRODUCTS.LIST}${queryParams.toString() ? '?' + queryParams.toString() : ''}`
    const products = await genericApi.get<ApiProduct[]>(url)
    return products.map(normalizeProduct)
  }

  async getProduct(productId: string) {
    const product = await genericApi.get<ApiProduct>(`${BASE_URL}${API_ENDPOINTS.MAIN_API.PRODUCTS.DETAIL}/${productId}`)
    return normalizeProduct(product)
  }

  async searchProducts(query: string) {
    return genericApi.get(`${BASE_URL}${API_ENDPOINTS.MAIN_API.PRODUCTS.SEARCH}?q=${encodeURIComponent(query)}`)
  }

  // Orders
  async createOrder(orderData: any) {
    return genericApi.post<Order>(`${BASE_URL}${API_ENDPOINTS.MAIN_API.ORDERS.CREATE}`, orderData)
  }

  async getOrder(orderId: string) {
    return genericApi.get<Order>(`${BASE_URL}${API_ENDPOINTS.MAIN_API.ORDERS.DETAIL}/${orderId}`)
  }

  async trackOrder(orderId: string) {
    return genericApi.get(`${BASE_URL}${API_ENDPOINTS.MAIN_API.ORDERS.DETAIL}/${orderId}/track`)
  }

  async cancelOrder(orderId: string) {
    return genericApi.delete(`${BASE_URL}${API_ENDPOINTS.MAIN_API.ORDERS.DETAIL}/${orderId}`)
  }

  // Categories
  async getCategories() {
    return genericApi.get(`${BASE_URL}${API_ENDPOINTS.MAIN_API.CATEGORIES}`)
  }

  async getCategory(slug: string) {
    return genericApi.get(`${BASE_URL}${API_ENDPOINTS.MAIN_API.CATEGORIES}/${slug}`)
  }

  async getCategoryProducts(slug: string, skip: number = 0, limit: number = 20) {
    return genericApi.get(`${BASE_URL}${API_ENDPOINTS.MAIN_API.CATEGORIES}/${slug}/products?skip=${skip}&limit=${limit}`)
  }

  // Reviews
  async createReview(reviewData: {
    product_id: string
    rating: number
    title: string
    comment: string
    images?: string[]
  }) {
    return genericApi.post(`${BASE_URL}${API_ENDPOINTS.MAIN_API.REVIEWS}`, reviewData)
  }

  async getProductReviews(productId: string, skip: number = 0, limit: number = 10) {
    return genericApi.get<Review[]>(`${BASE_URL}${API_ENDPOINTS.MAIN_API.REVIEWS}/product/${productId}?skip=${skip}&limit=${limit}`)
  }

  async markReviewHelpful(reviewId: string) {
    return genericApi.post(`${BASE_URL}${API_ENDPOINTS.MAIN_API.REVIEWS}/${reviewId}/helpful`, {})
  }

  async deleteReview(reviewId: string) {
    return genericApi.delete(`${BASE_URL}${API_ENDPOINTS.MAIN_API.REVIEWS}/${reviewId}`)
  }

  // Stats
  async getStats() {
    return genericApi.get(`${BASE_URL}/api/stats`)
  }

  async getTrendingProducts(limit: number = 10) {
    const products = await genericApi.get<ApiProduct[]>(`${BASE_URL}/api/products/trending?limit=${limit}`)
    return products.map(normalizeProduct)
  }

  async getDeals(limit: number = 10) {
    const products = await genericApi.get<ApiProduct[]>(`${BASE_URL}/api/products/deals?limit=${limit}`)
    return products.map(normalizeProduct)
  }

  async getSearchSuggestions(query: string) {
    const response = await genericApi.get<SearchSuggestionResponse>(`${BASE_URL}/api/products/search/suggestions?q=${encodeURIComponent(query)}`)
    return {
      ...response,
      suggestions: response.suggestions.map((suggestion) => ({
        ...suggestion,
        images: resolveImageUrl(suggestion.images),
      })),
    }
  }
}

export const mainApi = new MainApiService()
