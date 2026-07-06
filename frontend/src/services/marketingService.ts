import { marketingApi } from './api'
import { API_ENDPOINTS } from '@/constants'
import { MarketingCampaign } from '@/types'

export interface CampaignRequest {
  product: string
  audience: string
  platform: string
}

export interface EmailCampaignRequest {
  product: string
  audience: string
}

export interface CampaignResponse {
  campaign_title: string
  tagline: string
  description: string
  caption: string
  hashtags: string[]
  call_to_action: string
}

export interface EmailCampaignResponse {
  subject: string
  email_body: string
  call_to_action: string
}

class MarketingService {
  // Generate marketing campaign
  async generateCampaign(data: CampaignRequest): Promise<CampaignResponse> {
    try {
      return await marketingApi.post(API_ENDPOINTS.MARKETING.CAMPAIGN, data)
    } catch (error) {
      console.error('Error generating campaign:', error)
      // Return mock data as fallback
      return this.getMockCampaign(data)
    }
  }

  // Generate email campaign
  async generateEmailCampaign(data: EmailCampaignRequest): Promise<EmailCampaignResponse> {
    try {
      return await marketingApi.post(API_ENDPOINTS.MARKETING.EMAIL_CAMPAIGN, data)
    } catch (error) {
      console.error('Error generating email campaign:', error)
      // Return mock data as fallback
      return this.getMockEmailCampaign(data)
    }
  }

  // Health check
  async healthCheck(): Promise<any> {
    return marketingApi.get(API_ENDPOINTS.MARKETING.HEALTH)
  }

  // Mock campaign data as fallback
  private getMockCampaign(data: CampaignRequest): CampaignResponse {
    const campaigns = {
      'Instagram': {
        campaign_title: `${data.product} Style Revolution`,
        tagline: `Elevate Your Style with ${data.product}`,
        description: `Discover the perfect blend of style and functionality with our premium ${data.product}. Designed for the modern ${data.audience} who values quality and aesthetics.`,
        caption: `✨ Transform your everyday with ${data.product} ✨ Experience the difference that quality makes. Perfect for ${data.audience} who demand excellence in every detail. 🔥`,
        hashtags: ['#Style', '#Quality', '#Premium', '#Fashion', '#Trendy'],
        call_to_action: 'Shop Now and Get 20% Off!'
      },
      'Facebook': {
        campaign_title: `${data.product} - Your Perfect Choice`,
        tagline: `Why ${data.audience} Choose ${data.product}`,
        description: `Join thousands of satisfied customers who have made ${data.product} their go-to choice. Built for ${data.audience} who appreciate value and performance.`,
        caption: `🎯 Looking for the perfect ${data.product}? Your search ends here! Trusted by ${data.audience} worldwide for its exceptional quality and unmatched performance. Don't miss out!`,
        hashtags: ['#Trusted', '#Quality', '#BestChoice', '#Customer', '#Satisfaction'],
        call_to_action: 'Order Today - Free Shipping!'
      },
      'Twitter': {
        campaign_title: `${data.product} Buzz`,
        tagline: `${data.product} - Simply Amazing`,
        description: `Quick, efficient, and reliable. ${data.product} is everything ${data.audience} need in one perfect package.`,
        caption: `🚀 ${data.product} is trending! Perfect for ${data.audience} who want the best. Limited time offer - grab yours now! ⚡`,
        hashtags: ['#Trending', '#Amazing', '#MustHave', '#Deal', '#LimitedTime'],
        call_to_action: 'Get Yours Now!'
      }
    }

    return campaigns[data.platform as keyof typeof campaigns] || campaigns['Instagram']
  }

  // Mock email campaign data as fallback
  private getMockEmailCampaign(data: EmailCampaignRequest): EmailCampaignResponse {
    return {
      subject: `Exclusive Deal: ${data.product} Just for ${data.audience}!`,
      email_body: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Hello ${data.audience}!</h2>
          
          <p>We have something special just for you! Our premium <strong>${data.product}</strong> is now available with an exclusive discount.</p>
          
          <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="margin: 0; color: #007bff;">Why Choose ${data.product}?</h3>
            <ul style="margin: 10px 0;">
              <li>Premium quality materials</li>
              <li>Designed specifically for ${data.audience}</li>
              <li>30-day money-back guarantee</li>
              <li>Free shipping on orders over Rs. 999</li>
            </ul>
          </div>
          
          <p>Don't miss this limited-time offer. Shop now and experience the difference!</p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="#" style="background: #007bff; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; font-weight: bold;">Shop ${data.product} Now</a>
          </div>
          
          <p style="font-size: 12px; color: #666;">This offer is valid for a limited time only. Terms and conditions apply.</p>
        </div>
      `,
      call_to_action: 'Shop Now - Limited Time Offer!'
    }
  }

  // Create marketing campaign record
  async createCampaignRecord(
    type: 'social' | 'email',
    data: CampaignRequest | EmailCampaignRequest,
    content: CampaignResponse | EmailCampaignResponse
  ): Promise<MarketingCampaign> {
    // Mock implementation - in a real app, this would save to a database
    const campaign: MarketingCampaign = {
      id: `campaign-${Date.now()}`,
      title: type === 'social' 
        ? (content as CampaignResponse).campaign_title
        : (content as EmailCampaignResponse).subject,
      description: type === 'social'
        ? (content as CampaignResponse).description
        : 'Email marketing campaign',
      content: type === 'social' 
        ? (content as CampaignResponse)
        : {
            campaign_title: (content as EmailCampaignResponse).subject,
            tagline: '',
            description: (content as EmailCampaignResponse).email_body,
            caption: '',
            hashtags: [],
            call_to_action: (content as EmailCampaignResponse).call_to_action,
          },
      type: type === 'social' ? 'social' : 'email',
      status: 'draft',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    return campaign
  }

  // Get saved campaigns (mock implementation)
  async getCampaigns(): Promise<MarketingCampaign[]> {
    // Mock implementation - would typically fetch from database
    const savedCampaigns = typeof window !== 'undefined' 
      ? JSON.parse(localStorage.getItem('marketing-campaigns') || '[]')
      : []
    
    return savedCampaigns
  }

  // Save campaign to local storage (mock persistence)
  async saveCampaign(campaign: MarketingCampaign): Promise<void> {
    if (typeof window !== 'undefined') {
      const campaigns = JSON.parse(localStorage.getItem('marketing-campaigns') || '[]')
      const existingIndex = campaigns.findIndex((c: MarketingCampaign) => c.id === campaign.id)
      
      if (existingIndex >= 0) {
        campaigns[existingIndex] = campaign
      } else {
        campaigns.push(campaign)
      }
      
      localStorage.setItem('marketing-campaigns', JSON.stringify(campaigns))
    }
  }

  // Delete campaign
  async deleteCampaign(campaignId: string): Promise<void> {
    if (typeof window !== 'undefined') {
      const campaigns = JSON.parse(localStorage.getItem('marketing-campaigns') || '[]')
      const filteredCampaigns = campaigns.filter((c: MarketingCampaign) => c.id !== campaignId)
      localStorage.setItem('marketing-campaigns', JSON.stringify(filteredCampaigns))
    }
  }
}

export const marketingService = new MarketingService()
