import { customerServiceApi } from './api'
import { API_ENDPOINTS } from '@/constants'
import { ApiResponse } from '@/types'

export interface ReturnRequest {
  customer_id: string
  order_id: string
  product_id: string
  reason: string
}

export interface Complaint {
  customer_id: string
  order_id: string
  complaint: string
}

export interface CancelOrderRequest {
  customer_id: string
  order_id: string
}

export interface RefundStatusRequest {
  customer_id: string
  order_id: string
}

export interface DeliveryIssue {
  customer_id: string
  order_id: string
  issue: string
}

export interface CustomerServiceResponse {
  status: string
  correlation_id: string
  message: string
}

export interface StatusResponse {
  status: string
  message?: string
  data?: any
}

class CustomerService {
  // Submit return request
  async submitReturnRequest(data: ReturnRequest): Promise<CustomerServiceResponse> {
    return customerServiceApi.post(API_ENDPOINTS.CUSTOMER_SERVICE.RETURN_REQUEST, data)
  }

  // Submit complaint
  async submitComplaint(data: Complaint): Promise<CustomerServiceResponse> {
    return customerServiceApi.post(API_ENDPOINTS.CUSTOMER_SERVICE.COMPLAINT, data)
  }

  // Cancel order
  async cancelOrder(data: CancelOrderRequest): Promise<CustomerServiceResponse> {
    return customerServiceApi.post(API_ENDPOINTS.CUSTOMER_SERVICE.CANCEL_ORDER, data)
  }

  // Check refund status
  async checkRefundStatus(data: RefundStatusRequest): Promise<CustomerServiceResponse> {
    return customerServiceApi.post(API_ENDPOINTS.CUSTOMER_SERVICE.REFUND_STATUS, data)
  }

  // Report delivery issue
  async reportDeliveryIssue(data: DeliveryIssue): Promise<CustomerServiceResponse> {
    return customerServiceApi.post(API_ENDPOINTS.CUSTOMER_SERVICE.DELIVERY_ISSUE, data)
  }

  // Check request status by correlation ID
  async checkStatus(correlationId: string): Promise<StatusResponse> {
    return customerServiceApi.get(`${API_ENDPOINTS.CUSTOMER_SERVICE.STATUS}/${correlationId}`)
  }

  // Health check
  async healthCheck(): Promise<any> {
    return customerServiceApi.get(API_ENDPOINTS.CUSTOMER_SERVICE.HEALTH)
  }

  // Mock chat response for AI assistant
  async sendChatMessage(message: string, userId?: string): Promise<{ response: string }> {
    // Since we don't have a direct chat endpoint, we'll simulate responses
    await new Promise(resolve => setTimeout(resolve, 1000)) // Simulate API delay
    
    const lowerMessage = message.toLowerCase()
    
    let response = "I'm here to help! You can ask me about:"
    
    if (lowerMessage.includes('return') || lowerMessage.includes('refund')) {
      response = "I can help you with returns and refunds. To process a return, I'll need your order ID and the reason for return. Would you like to start a return request?"
    } else if (lowerMessage.includes('track') || lowerMessage.includes('order')) {
      response = "To track your order, please provide your order ID. I can check the status and provide updates on shipping and delivery."
    } else if (lowerMessage.includes('cancel')) {
      response = "I can help you cancel your order if it hasn't been shipped yet. Please provide your order ID and I'll check if cancellation is possible."
    } else if (lowerMessage.includes('delivery') || lowerMessage.includes('shipping')) {
      response = "Having delivery issues? I can help you report delivery problems and get them resolved. What specific issue are you experiencing?"
    } else if (lowerMessage.includes('product') || lowerMessage.includes('recommend')) {
      response = "I can help you find products! What type of item are you looking for? You can browse our categories or tell me your specific needs."
    } else if (lowerMessage.includes('complaint')) {
      response = "I'm sorry to hear you're having an issue. I can help you file a complaint and make sure it gets proper attention. Could you tell me more about the problem?"
    }
    
    return { response }
  }
}

export const customerService = new CustomerService()