'use client'

import React, { useEffect } from 'react'
import { Provider } from 'react-redux'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { Toaster } from 'react-hot-toast'

import { store } from '@/store'
import { initializeTheme } from '@/store/slices/uiSlice'
import { loadFromStorage as loadCartFromStorage } from '@/store/slices/cartSlice'
import { loadFromStorage as loadWishlistFromStorage } from '@/store/slices/wishlistSlice'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import AIChat from '@/components/layout/AIChat'
import CartDrawer from '@/components/layout/CartDrawer'

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes
      retry: 2,
      refetchOnWindowFocus: false,
    },
  },
})

function StoreInitializer() {
  useEffect(() => {
    // Initialize theme
    store.dispatch(initializeTheme())
    
    // Load cart from localStorage
    store.dispatch(loadCartFromStorage())
    
    // Load wishlist from localStorage
    store.dispatch(loadWishlistFromStorage())
  }, [])

  return null
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <StoreInitializer />
        
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
          <Navbar />
          
          <main className="flex-1">
            {children}
          </main>
          
          <Footer />
          <AIChat />
          <CartDrawer />
        </div>

        {/* Toast Notifications */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: 'var(--background)',
              color: 'var(--foreground)',
              border: '1px solid var(--border)',
            },
            success: {
              iconTheme: {
                primary: '#10b981',
                secondary: '#ffffff',
              },
            },
            error: {
              iconTheme: {
                primary: '#ef4444',
                secondary: '#ffffff',
              },
            },
          }}
        />

        {/* React Query Devtools (only in development) */}
        <ReactQueryDevtools initialIsOpen={false} />
      </QueryClientProvider>
    </Provider>
  )
}