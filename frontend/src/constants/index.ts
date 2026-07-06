// API Endpoints
export const API_ENDPOINTS = {
  // Main API Gateway
  MAIN_API: {
    BASE_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080',
    AUTH: {
      REGISTER: '/api/auth/register',
      LOGIN: '/api/auth/login',
      ME: '/api/auth/me',
      RESET_PASSWORD: '/api/auth/reset-password',
    },
    PRODUCTS: {
      LIST: '/api/products',
      DETAIL: '/api/products',
      SEARCH: '/api/products/search/suggestions',
    },
    ORDERS: {
      CREATE: '/api/orders',
      LIST: '/api/orders',
      DETAIL: '/api/orders',
    },
    CATEGORIES: '/api/categories',
    REVIEWS: '/api/reviews',
    WISHLIST: '/api/wishlist',
  },
  
  // Customer Service Agent
  CUSTOMER_SERVICE: {
    BASE_URL: process.env.NEXT_PUBLIC_CUSTOMER_SERVICE_URL || 'http://localhost:8000',
    RETURN_REQUEST: '/return-request',
    COMPLAINT: '/complaint',
    CANCEL_ORDER: '/cancel-order',
    REFUND_STATUS: '/refund-status',
    DELIVERY_ISSUE: '/delivery-issue',
    STATUS: '/status',
    HEALTH: '/health',
  },
  
  // Inventory Agent
  INVENTORY: {
    BASE_URL: process.env.NEXT_PUBLIC_INVENTORY_URL || 'http://localhost:8001',
    LOGIN: '/login',
    PRODUCTS: '/products',
    STOCK: '/stock',
    LOW_STOCK: '/low-stock',
    OUT_OF_STOCK: '/out-of-stock',
    INVENTORY_SUMMARY: '/inventory-summary',
  },
  
  // Marketing Agent
  MARKETING: {
    BASE_URL: process.env.NEXT_PUBLIC_MARKETING_URL || 'http://localhost:8002',
    CAMPAIGN: '/campaign',
    EMAIL_CAMPAIGN: '/email-campaign',
    HEALTH: '/health',
  },
} as const;

// Product Categories
export const CATEGORIES = [
  {
    id: '1',
    name: 'Men Fashion',
    slug: 'men-fashion',
    image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=300&h=300&fit=crop',
    subcategories: ['Tshirts', 'Shirts', 'Jeans', 'Shorts'],
  },
  {
    id: '2',
    name: 'Women Fashion',
    slug: 'women-fashion',
    image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=300&h=300&fit=crop',
    subcategories: ['Tops', 'Dresses', 'Skirts', 'Kurtas'],
  },
  {
    id: '3',
    name: 'Kids Fashion',
    slug: 'kids-fashion',
    image: 'https://images.unsplash.com/photo-1503919545889-aef636e10ad4?w=300&h=300&fit=crop',
    subcategories: ['Tshirts', 'Tops', 'Shorts', 'Skirts'],
  },
  {
    id: '4',
    name: 'Footwear',
    slug: 'footwear',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300&h=300&fit=crop',
    subcategories: ['Casual Shoes', 'Formal Shoes', 'Heels', 'Flats'],
  },
  {
    id: '5',
    name: 'Sportswear',
    slug: 'sportswear',
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=300&h=300&fit=crop',
    subcategories: ['Sports Shoes', 'Sports Sandals', 'Shorts', 'Tshirts'],
  },
  {
    id: '6',
    name: 'Ethnic Wear',
    slug: 'ethnic-wear',
    image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=300&h=300&fit=crop',
    subcategories: ['Kurtas', 'Salwar', 'Dresses'],
  },
] as const;

// Dummy Products Data
export const DUMMY_PRODUCTS = [
  {
    id: '1',
    name: 'iPhone 15 Pro',
    description: 'Titanium design, A17 Pro chip, and fast delivery across major Indian cities.',
    price: 134900,
    originalPrice: 144900,
    images: [
      'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=500&h=500&fit=crop',
      'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500&h=500&fit=crop',
    ],
    category: 'Mobiles & Electronics',
    brand: 'Apple',
    rating: 4.8,
    reviewCount: 1250,
    stock: 50,
    sku: 'IPHONE15PRO',
    tags: ['smartphone', 'apple', 'premium'],
    specifications: {
      'Display': '6.1-inch Super Retina XDR',
      'Chip': 'A17 Pro',
      'Camera': 'Pro camera system',
      'Storage': '128GB',
    },
    features: ['Face ID', '5G capable', 'Water resistant', 'Wireless charging'],
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: '2',
    name: 'Nike Air Max 270',
    description: 'Comfortable running shoes with Max Air cushioning for everyday city wear.',
    price: 11995,
    originalPrice: 14995,
    images: [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&h=500&fit=crop',
      'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=500&h=500&fit=crop',
    ],
    category: 'Indian Fashion',
    brand: 'Nike',
    rating: 4.6,
    reviewCount: 890,
    stock: 75,
    sku: 'AIRMAX270',
    tags: ['shoes', 'nike', 'running'],
    specifications: {
      'Material': 'Mesh and synthetic',
      'Sole': 'Rubber',
      'Closure': 'Lace-up',
      'Heel Height': '32mm',
    },
    features: ['Air Max technology', 'Breathable mesh', 'Durable outsole'],
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
] as const;

// Navigation Links
export const NAVIGATION_LINKS = [
  { name: 'Home', href: '/' },
  { name: 'Products', href: '/products' },
  { name: 'Categories', href: '/categories' },
  { name: 'Offers', href: '/offers' },
  { name: 'About', href: '/about' },
  { name: 'Contact', href: '/contact' },
] as const;

// Footer Links
export const FOOTER_LINKS = {
  company: [
    { name: 'About Us', href: '/about' },
    { name: 'Careers', href: '/careers' },
    { name: 'Press', href: '/press' },
    { name: 'Blog', href: '/blog' },
  ],
  support: [
    { name: 'Help Center', href: '/help' },
    { name: 'Contact Us', href: '/contact' },
    { name: 'FAQ', href: '/faq' },
    { name: 'Returns', href: '/returns' },
  ],
  legal: [
    { name: 'Privacy Policy', href: '/privacy' },
    { name: 'Terms of Service', href: '/terms' },
    { name: 'Cookie Policy', href: '/cookies' },
    { name: 'Refund Policy', href: '/refund-policy' },
  ],
} as const;

// Order Status Steps
export const ORDER_STATUS_STEPS = [
  { key: 'pending', label: 'Order Placed', description: 'Your order has been received' },
  { key: 'confirmed', label: 'Confirmed', description: 'Order confirmed by seller' },
  { key: 'processing', label: 'Processing', description: 'Your order is being prepared' },
  { key: 'shipped', label: 'Shipped', description: 'Your order is on the way' },
  { key: 'delivered', label: 'Delivered', description: 'Order delivered successfully' },
] as const;

// Payment Methods
export const PAYMENT_METHODS = [
  { id: 'cod', name: 'Cash on Delivery', icon: '💵' },
  { id: 'upi', name: 'UPI Payment', icon: '📱' },
  { id: 'card', name: 'Credit/Debit Card', icon: '💳' },
] as const;

// Sort Options
export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'price-low', label: 'Price: Low to High' },
  { value: 'price-high', label: 'Price: High to Low' },
  { value: 'rating', label: 'Highest Rated' },
  { value: 'popularity', label: 'Most Popular' },
] as const;

// Testimonials
export const TESTIMONIALS = [
  {
    id: '1',
    name: 'Ananya Sharma',
    avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100&h=100&fit=crop&crop=face',
    rating: 5,
    comment: 'Smooth checkout, quick Bengaluru delivery, and genuinely useful recommendations.',
    product: 'iPhone 15 Pro',
  },
  {
    id: '2',
    name: 'Rohan Mehta',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
    rating: 5,
    comment: 'The AI assistant helped compare options without making the page feel crowded.',
    product: 'Nike Air Max 270',
  },
  {
    id: '3',
    name: 'Priya Nair',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face',
    rating: 5,
    comment: 'Reliable packaging, clear order updates, and pricing that makes sense in INR.',
    product: 'MacBook Pro',
  },
] as const;

// FAQ Data
export const FAQ_DATA = [
  {
    question: 'How do I track my order?',
    answer: 'You can track your order by going to "My Orders" in your account dashboard or by using the tracking number sent to your email.',
  },
  {
    question: 'What is your return policy?',
    answer: 'We offer a 30-day return policy for most items. Items must be unused and in original packaging. Some restrictions apply.',
  },
  {
    question: 'How does the AI assistant work?',
    answer: 'Our AI assistant can help you find products, track orders, handle returns, and answer questions about our services 24/7.',
  },
  {
    question: 'Do you offer international shipping?',
    answer: 'Yes, we ship to most countries worldwide. Shipping costs and delivery times vary by location.',
  },
  {
    question: 'How can I change or cancel my order?',
    answer: 'You can change or cancel your order within 1 hour of placing it through your account dashboard or by contacting our AI assistant.',
  },
] as const;
