import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { CartItem, Cart } from '@/types'

const TAX_RATE = 0.18 // 18% GST
const FREE_SHIPPING_THRESHOLD = 999 // Free shipping over Rs. 999
const SHIPPING_COST = 49 // Standard shipping cost

const initialState: Cart = {
  items: [],
  totalItems: 0,
  subtotal: 0,
  tax: 0,
  shipping: 0,
  total: 0,
  discount: 0,
}

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action: PayloadAction<Omit<CartItem, 'id'>>) => {
      const existingItem = state.items.find(
        item => item.productId === action.payload.productId &&
        JSON.stringify(item.variant) === JSON.stringify(action.payload.variant)
      )

      if (existingItem) {
        existingItem.quantity += action.payload.quantity
      } else {
        const newItem: CartItem = {
          id: `cart-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          ...action.payload,
        }
        state.items.push(newItem)
      }

      cartSlice.caseReducers.calculateTotals(state)
      cartSlice.caseReducers.saveToStorage(state)
    },
    
    removeFromCart: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter(item => item.id !== action.payload)
      cartSlice.caseReducers.calculateTotals(state)
      cartSlice.caseReducers.saveToStorage(state)
    },
    
    updateQuantity: (state, action: PayloadAction<{ id: string; quantity: number }>) => {
      const item = state.items.find(item => item.id === action.payload.id)
      if (item) {
        if (action.payload.quantity <= 0) {
          state.items = state.items.filter(item => item.id !== action.payload.id)
        } else {
          item.quantity = Math.max(1, Math.min(action.payload.quantity, 99)) // Limit quantity between 1-99
        }
      }
      cartSlice.caseReducers.calculateTotals(state)
      cartSlice.caseReducers.saveToStorage(state)
    },

    incrementQuantity: (state, action: PayloadAction<string>) => {
      const item = state.items.find(item => item.id === action.payload)
      if (item && item.quantity < 99) {
        item.quantity += 1
      }
      cartSlice.caseReducers.calculateTotals(state)
      cartSlice.caseReducers.saveToStorage(state)
    },

    decrementQuantity: (state, action: PayloadAction<string>) => {
      const item = state.items.find(item => item.id === action.payload)
      if (item) {
        if (item.quantity > 1) {
          item.quantity -= 1
        } else {
          state.items = state.items.filter(i => i.id !== action.payload)
        }
      }
      cartSlice.caseReducers.calculateTotals(state)
      cartSlice.caseReducers.saveToStorage(state)
    },
    
    clearCart: (state) => {
      state.items = []
      state.discount = 0
      cartSlice.caseReducers.calculateTotals(state)
      cartSlice.caseReducers.saveToStorage(state)
    },
    
    applyCoupon: (state, action: PayloadAction<number>) => {
      // Ensure discount doesn't exceed subtotal
      state.discount = Math.min(action.payload, state.subtotal)
      cartSlice.caseReducers.calculateTotals(state)
      cartSlice.caseReducers.saveToStorage(state)
    },

    removeCoupon: (state) => {
      state.discount = 0
      cartSlice.caseReducers.calculateTotals(state)
      cartSlice.caseReducers.saveToStorage(state)
    },
    
    calculateTotals: (state) => {
      // Calculate total items
      state.totalItems = state.items.reduce((total, item) => total + item.quantity, 0)
      
      // Calculate subtotal
      state.subtotal = Number(
        state.items.reduce((total, item) => total + (item.price * item.quantity), 0).toFixed(2)
      )
      
      // Calculate tax (percentage of subtotal)
      state.tax = Number((state.subtotal * TAX_RATE).toFixed(2))
      
      // Calculate shipping
      if (state.subtotal >= FREE_SHIPPING_THRESHOLD || state.items.length === 0) {
        state.shipping = 0
      } else {
        state.shipping = SHIPPING_COST
      }
      
      // Calculate total
      state.total = Number(
        (state.subtotal + state.tax + state.shipping - state.discount).toFixed(2)
      )

      // Ensure total is never negative
      state.total = Math.max(0, state.total)
    },
    
    loadFromStorage: (state) => {
      if (typeof window !== 'undefined') {
        try {
          const cartData = localStorage.getItem('cart')
          if (cartData) {
            const parsedCart = JSON.parse(cartData)
            
            // Validate cart data
            if (parsedCart && Array.isArray(parsedCart.items)) {
              Object.assign(state, parsedCart)
              cartSlice.caseReducers.calculateTotals(state)
            }
          }
        } catch (error) {
          console.error('Error loading cart from storage:', error)
          // Reset to initial state on error
          Object.assign(state, initialState)
        }
      }
    },
    
    saveToStorage: (state) => {
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem('cart', JSON.stringify(state))
        } catch (error) {
          console.error('Error saving cart to storage:', error)
        }
      }
    },

    syncWithServer: (state, action: PayloadAction<Cart>) => {
      // Sync cart with server data (useful after login)
      Object.assign(state, action.payload)
      cartSlice.caseReducers.calculateTotals(state)
      cartSlice.caseReducers.saveToStorage(state)
    },
  },
})

export const {
  addToCart,
  removeFromCart,
  updateQuantity,
  incrementQuantity,
  decrementQuantity,
  clearCart,
  applyCoupon,
  removeCoupon,
  calculateTotals,
  loadFromStorage,
  syncWithServer,
} = cartSlice.actions

export default cartSlice.reducer
