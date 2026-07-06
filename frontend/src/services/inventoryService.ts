import { inventoryApi } from './api'
import { API_ENDPOINTS } from '@/constants'
import { Product, InventoryItem, InventorySummary } from '@/types'

export interface LoginCredentials {
  username: string
  password: string
}

export interface LoginResponse {
  access_token: string
  token_type: string
}

export interface StockUpdate {
  stock: number
}

class InventoryService {
  // Authentication
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    // Convert to form data as required by the backend
    const formData = new FormData()
    formData.append('username', credentials.username)
    formData.append('password', credentials.password)
    
    return inventoryApi.post(API_ENDPOINTS.INVENTORY.LOGIN, formData, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    })
  }

  // Get all products
  async getAllProducts(): Promise<InventoryItem[]> {
    return inventoryApi.get(API_ENDPOINTS.INVENTORY.PRODUCTS)
  }

  // Add new product
  async addProduct(product: Omit<InventoryItem, 'id' | 'status'>): Promise<InventoryItem> {
    return inventoryApi.post(API_ENDPOINTS.INVENTORY.PRODUCTS, product)
  }

  // Delete product
  async deleteProduct(productId: string): Promise<void> {
    return inventoryApi.delete(`${API_ENDPOINTS.INVENTORY.PRODUCTS}/${productId}`)
  }

  // Get stock for specific product
  async getProductStock(productId: string): Promise<{ stock: number }> {
    return inventoryApi.get(`${API_ENDPOINTS.INVENTORY.STOCK}/${productId}`)
  }

  // Update stock
  async updateStock(productId: string, stockData: StockUpdate): Promise<InventoryItem> {
    return inventoryApi.put(`${API_ENDPOINTS.INVENTORY.STOCK}/${productId}`, stockData)
  }

  // Get low stock products
  async getLowStockProducts(): Promise<InventoryItem[]> {
    return inventoryApi.get(API_ENDPOINTS.INVENTORY.LOW_STOCK)
  }

  // Get out of stock products
  async getOutOfStockProducts(): Promise<InventoryItem[]> {
    return inventoryApi.get(API_ENDPOINTS.INVENTORY.OUT_OF_STOCK)
  }

  // Get inventory summary
  async getInventorySummary(): Promise<InventorySummary> {
    return inventoryApi.get(API_ENDPOINTS.INVENTORY.INVENTORY_SUMMARY)
  }

  // Mock method to convert InventoryItem to Product format for frontend compatibility
  convertToProduct(item: InventoryItem): Product {
    return {
      id: item.id,
      name: item.name,
      description: `${item.name} - ${item.category}`,
      price: item.price,
      images: [
        `https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop`,
        `https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&h=500&fit=crop`,
      ],
      category: item.category,
      brand: item.supplier,
      rating: 4.5,
      reviewCount: Math.floor(Math.random() * 500) + 50,
      stock: item.stock,
      sku: item.sku,
      tags: [item.category.toLowerCase()],
      specifications: {
        'SKU': item.sku,
        'Category': item.category,
        'Supplier': item.supplier,
        'Reorder Level': item.reorderLevel.toString(),
      },
      features: [`High quality ${item.category.toLowerCase()}`, 'Fast delivery', 'Warranty included'],
      isActive: item.status === 'available',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
  }

  // Get products in Product format (for frontend compatibility)
  async getProductsAsProducts(): Promise<Product[]> {
    try {
      const items = await this.getAllProducts()
      return items.map(item => this.convertToProduct(item))
    } catch (error) {
      console.error('Error fetching products from inventory:', error)
      // Return mock data as fallback
      return this.getMockProducts()
    }
  }

  // Mock products data as fallback
  private getMockProducts(): Product[] {
    return [
      {
        id: '1',
        name: 'Pepsi Cola',
        description: 'Refreshing cola drink with the perfect blend of sweetness and fizz.',
        price: 20,
        images: [
          'https://images.unsplash.com/photo-1629203851122-3726ecdf080e?w=500&h=500&fit=crop',
        ],
        category: 'Soft Drink',
        brand: 'PepsiCo',
        rating: 4.2,
        reviewCount: 156,
        stock: 100,
        sku: 'PEP001',
        tags: ['beverage', 'cola', 'refreshing'],
        specifications: {
          'Volume': '350ml',
          'Calories': '150 per serving',
          'Sugar': '39g',
          'Caffeine': '38mg',
        },
        features: ['Ice cold taste', 'No artificial preservatives', 'Recyclable bottle'],
        isActive: true,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
      },
      {
        id: '2',
        name: 'Fanta Orange',
        description: 'Bright and bubbly orange flavored soda with natural fruit flavors.',
        price: 20,
        images: [
          'https://images.unsplash.com/photo-1624552184280-12d0c4a64573?w=500&h=500&fit=crop',
        ],
        category: 'Soft Drink',
        brand: 'Coca-Cola Company',
        rating: 4.0,
        reviewCount: 98,
        stock: 80,
        sku: 'FAN001',
        tags: ['beverage', 'orange', 'fruity'],
        specifications: {
          'Volume': '350ml',
          'Calories': '140 per serving',
          'Sugar': '35g',
          'Vitamin C': '100% DV',
        },
        features: ['Real fruit flavors', 'Vitamin enriched', 'Zero fat'],
        isActive: true,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
      },
      {
        id: '3',
        name: 'Coca-Cola Classic',
        description: 'The original and iconic cola taste that has been refreshing the world.',
        price: 20,
        images: [
          'https://images.unsplash.com/photo-1554866585-cd94860890b7?w=500&h=500&fit=crop',
        ],
        category: 'Soft Drink',
        brand: 'Coca-Cola Company',
        rating: 4.7,
        reviewCount: 2340,
        stock: 60,
        sku: 'COC001',
        tags: ['beverage', 'cola', 'classic'],
        specifications: {
          'Volume': '350ml',
          'Calories': '140 per serving',
          'Sugar': '39g',
          'Caffeine': '34mg',
        },
        features: ['Original recipe', 'Iconic taste', 'World famous'],
        isActive: true,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
      },
      {
        id: '4',
        name: 'Sprite Lemon-Lime',
        description: 'Crisp and clean lemon-lime soda with a refreshing citrus taste.',
        price: 18,
        images: [
          'https://images.unsplash.com/photo-1581636625402-29b2a704ef13?w=500&h=500&fit=crop',
        ],
        category: 'Soft Drink',
        brand: 'Coca-Cola Company',
        rating: 4.3,
        reviewCount: 187,
        stock: 15,
        sku: 'SPR001',
        tags: ['beverage', 'lemon-lime', 'citrus'],
        specifications: {
          'Volume': '350ml',
          'Calories': '100 per serving',
          'Sugar': '25g',
          'Caffeine': '0mg',
        },
        features: ['Caffeine free', 'Clear and crisp', 'Natural lemon-lime flavors'],
        isActive: true,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
      },
      {
        id: '5',
        name: 'Water Bottle',
        description: 'Pure and clean drinking water in convenient 500ml bottle.',
        price: 15,
        images: [
          'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=500&h=500&fit=crop',
        ],
        category: 'Water',
        brand: 'Local Supplier',
        rating: 4.8,
        reviewCount: 445,
        stock: 0,
        sku: 'WAT001',
        tags: ['water', 'hydration', 'pure'],
        specifications: {
          'Volume': '500ml',
          'Source': 'Natural spring',
          'pH Level': '7.2',
          'Minerals': 'Essential minerals added',
        },
        features: ['BPA free bottle', 'Eco-friendly packaging', '100% pure'],
        isActive: false,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
      },
    ]
  }
}

export const inventoryService = new InventoryService()