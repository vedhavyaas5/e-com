import { createSlice, PayloadAction } from '@reduxjs/toolkit'

interface UiState {
  isDarkMode: boolean
  isMobileMenuOpen: boolean
  isCartDrawerOpen: boolean
  isChatOpen: boolean
  searchQuery: string
  isLoading: boolean
  notifications: Array<{
    id: string
    type: 'success' | 'error' | 'warning' | 'info'
    message: string
    duration?: number
  }>
}

const initialState: UiState = {
  isDarkMode: false,
  isMobileMenuOpen: false,
  isCartDrawerOpen: false,
  isChatOpen: false,
  searchQuery: '',
  isLoading: false,
  notifications: [],
}

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setDarkMode: (state, action: PayloadAction<boolean>) => {
      state.isDarkMode = action.payload
      if (typeof window !== 'undefined') {
        localStorage.setItem('darkMode', JSON.stringify(action.payload))
        if (action.payload) {
          document.documentElement.classList.add('dark')
        } else {
          document.documentElement.classList.remove('dark')
        }
      }
    },
    
    toggleDarkMode: (state) => {
      state.isDarkMode = !state.isDarkMode
      if (typeof window !== 'undefined') {
        localStorage.setItem('darkMode', JSON.stringify(state.isDarkMode))
        if (state.isDarkMode) {
          document.documentElement.classList.add('dark')
        } else {
          document.documentElement.classList.remove('dark')
        }
      }
    },
    
    setMobileMenuOpen: (state, action: PayloadAction<boolean>) => {
      state.isMobileMenuOpen = action.payload
    },
    
    toggleMobileMenu: (state) => {
      state.isMobileMenuOpen = !state.isMobileMenuOpen
    },
    
    setCartDrawerOpen: (state, action: PayloadAction<boolean>) => {
      state.isCartDrawerOpen = action.payload
    },
    
    toggleCartDrawer: (state) => {
      state.isCartDrawerOpen = !state.isCartDrawerOpen
    },
    
    setChatOpen: (state, action: PayloadAction<boolean>) => {
      state.isChatOpen = action.payload
    },
    
    toggleChat: (state) => {
      state.isChatOpen = !state.isChatOpen
    },
    
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload
    },
    
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload
    },
    
    addNotification: (state, action: PayloadAction<Omit<UiState['notifications'][0], 'id'>>) => {
      const notification = {
        id: `notification-${Date.now()}-${Math.random()}`,
        ...action.payload,
      }
      state.notifications.push(notification)
    },
    
    removeNotification: (state, action: PayloadAction<string>) => {
      state.notifications = state.notifications.filter(
        notification => notification.id !== action.payload
      )
    },
    
    clearNotifications: (state) => {
      state.notifications = []
    },
    
    initializeTheme: (state) => {
      if (typeof window !== 'undefined') {
        const savedTheme = localStorage.getItem('darkMode')
        if (savedTheme) {
          state.isDarkMode = JSON.parse(savedTheme)
        } else {
          // Check system preference
          state.isDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches
        }
        
        if (state.isDarkMode) {
          document.documentElement.classList.add('dark')
        } else {
          document.documentElement.classList.remove('dark')
        }
      }
    },
  },
})

export const {
  setDarkMode,
  toggleDarkMode,
  setMobileMenuOpen,
  toggleMobileMenu,
  setCartDrawerOpen,
  toggleCartDrawer,
  setChatOpen,
  toggleChat,
  setSearchQuery,
  setLoading,
  addNotification,
  removeNotification,
  clearNotifications,
  initializeTheme,
} = uiSlice.actions

export default uiSlice.reducer