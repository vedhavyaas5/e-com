import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse, AxiosError } from 'axios'
import { API_ENDPOINTS } from '@/constants'

interface ApiError {
  message: string
  status?: number
  detail?: any
}

// Base API client with enhanced error handling
class ApiClient {
  private client: AxiosInstance
  private retryCount = 3
  private retryDelay = 1000

  constructor(baseURL: string) {
    this.client = axios.create({
      baseURL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    })

    this.setupInterceptors()
  }

  private setupInterceptors() {
    // Request interceptor
    this.client.interceptors.request.use(
      (config) => {
        // Add request timestamp for monitoring
        config.metadata = { startTime: new Date().getTime() }
        
        return config
      },
      (error) => {
        console.error('Request error:', error)
        return Promise.reject(this.handleError(error))
      }
    )

    // Response interceptor
    this.client.interceptors.response.use(
      (response) => {
        // Log response time in development
        if (process.env.NODE_ENV === 'development' && response.config.metadata) {
          const duration = new Date().getTime() - response.config.metadata.startTime
          console.log(`[API] ${response.config.method?.toUpperCase()} ${response.config.url} - ${duration}ms`)
        }
        return response
      },
      async (error: AxiosError) => {
        const originalRequest = error.config as any

        // Handle 429 Too Many Requests with retry
        if (error.response?.status === 429 && !originalRequest._retry && originalRequest._retryCount < this.retryCount) {
          originalRequest._retry = true
          originalRequest._retryCount = (originalRequest._retryCount || 0) + 1
          
          await this.sleep(this.retryDelay * originalRequest._retryCount)
          return this.client(originalRequest)
        }

        // Handle network errors with retry
        if (!error.response && !originalRequest._retry && originalRequest._retryCount < this.retryCount) {
          originalRequest._retry = true
          originalRequest._retryCount = (originalRequest._retryCount || 0) + 1
          
          await this.sleep(this.retryDelay * originalRequest._retryCount)
          return this.client(originalRequest)
        }

        return Promise.reject(this.handleError(error))
      }
    )
  }

  private handleError(error: any): ApiError {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<any>
      
      if (axiosError.response) {
        // Server responded with error
        return {
          message: axiosError.response.data?.detail || axiosError.response.data?.message || 'Server error occurred',
          status: axiosError.response.status,
          detail: axiosError.response.data
        }
      } else if (axiosError.request) {
        // No response received
        return {
          message: 'No response from server. Please check your connection.',
          status: 0
        }
      }
    }
    
    // Generic error
    return {
      message: error.message || 'An unexpected error occurred',
      status: 500
    }
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
  }

  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    try {
      const response: AxiosResponse<T> = await this.client.get(url, config)
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  }

  async post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    try {
      const response: AxiosResponse<T> = await this.client.post(url, data, config)
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  }

  async put<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    try {
      const response: AxiosResponse<T> = await this.client.put(url, data, config)
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  }

  async patch<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    try {
      const response: AxiosResponse<T> = await this.client.patch(url, data, config)
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  }

  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    try {
      const response: AxiosResponse<T> = await this.client.delete(url, config)
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  }

  // Upload file with progress
  async upload<T>(
    url: string, 
    formData: FormData, 
    onProgress?: (progress: number) => void
  ): Promise<T> {
    try {
      const response: AxiosResponse<T> = await this.client.post(url, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          if (onProgress && progressEvent.total) {
            const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total)
            onProgress(progress)
          }
        }
      })
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  }
}

// Extend AxiosRequestConfig to include metadata
declare module 'axios' {
  export interface AxiosRequestConfig {
    metadata?: {
      startTime: number
    }
    _retry?: boolean
    _retryCount?: number
  }
}

// API clients for different services
export const customerServiceApi = new ApiClient(API_ENDPOINTS.CUSTOMER_SERVICE.BASE_URL)
export const inventoryApi = new ApiClient(API_ENDPOINTS.INVENTORY.BASE_URL)
export const marketingApi = new ApiClient(API_ENDPOINTS.MARKETING.BASE_URL)

// Generic API client (can be used for external APIs or mock data)
export const genericApi = new ApiClient('')

export default ApiClient