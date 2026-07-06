import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { WishlistItem } from '@/types'

interface WishlistState {
  items: WishlistItem[]
}

const initialState: WishlistState = {
  items: [],
}

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState,
  reducers: {
    addToWishlist: (state, action: PayloadAction<Omit<WishlistItem, 'id' | 'addedAt'>>) => {
      const existingItem = state.items.find(
        item => item.productId === action.payload.productId
      )

      if (!existingItem) {
        const newItem: WishlistItem = {
          id: `wishlist-${Date.now()}-${Math.random()}`,
          ...action.payload,
          addedAt: new Date().toISOString(),
        }
        state.items.push(newItem)
        wishlistSlice.caseReducers.saveToStorage(state)
      }
    },
    
    removeFromWishlist: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter(item => item.productId !== action.payload)
      wishlistSlice.caseReducers.saveToStorage(state)
    },
    
    clearWishlist: (state) => {
      state.items = []
      wishlistSlice.caseReducers.saveToStorage(state)
    },
    
    toggleWishlist: (state, action: PayloadAction<Omit<WishlistItem, 'id' | 'addedAt'>>) => {
      const existingItemIndex = state.items.findIndex(
        item => item.productId === action.payload.productId
      )

      if (existingItemIndex >= 0) {
        state.items.splice(existingItemIndex, 1)
      } else {
        const newItem: WishlistItem = {
          id: `wishlist-${Date.now()}-${Math.random()}`,
          ...action.payload,
          addedAt: new Date().toISOString(),
        }
        state.items.push(newItem)
      }
      
      wishlistSlice.caseReducers.saveToStorage(state)
    },
    
    loadFromStorage: (state) => {
      if (typeof window !== 'undefined') {
        const wishlistData = localStorage.getItem('wishlist')
        if (wishlistData) {
          try {
            const parsedWishlist = JSON.parse(wishlistData)
            state.items = parsedWishlist.items || []
          } catch (error) {
            console.error('Error loading wishlist from storage:', error)
          }
        }
      }
    },
    
    saveToStorage: (state) => {
      if (typeof window !== 'undefined') {
        localStorage.setItem('wishlist', JSON.stringify(state))
      }
    },
  },
})

export const {
  addToWishlist,
  removeFromWishlist,
  clearWishlist,
  toggleWishlist,
  loadFromStorage,
} = wishlistSlice.actions

export default wishlistSlice.reducer