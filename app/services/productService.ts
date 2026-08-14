import axios from 'axios';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || 'http://10.0.0.225:5001';
const API_TIMEOUT = parseInt(process.env.EXPO_PUBLIC_API_TIMEOUT || '30000');

export interface DatabaseProduct {
  _id: string;
  id: string;
  title: string;
  category: string;
  subcategory?: string;
  price: number;
  original_price?: number;
  discount_percent?: number;
  description: string;
  detailed_description?: string;
  style: string[];
  colors: string[];
  primary_color: string;
  materials: string[];
  dimensions: {
    length: number;
    width: number;
    height: number;
    unit: string;
  };
  weight: number;
  suitable_rooms: string[];
  suitable_styles: string[];
  features: string[];
  care_instructions?: string;
  availability: string;
  stock_count: number;
  rating: number;
  review_count: number;
  imageUrl: string;
  image_gallery?: string[];
  tags: string[];
  brand: string;
  model: string;
  sku: string;
  // Enhanced properties from AI analysis
  styling_tips?: string[];
  complementary_items?: string[];
  placement_suggestion?: string;
  color_coordination?: string;
  reasoning?: string;
  priority?: 'high' | 'medium' | 'low';
  personalization_score?: number;
}

export interface RoomAnalysis {
  room_type?: string;
  current_styles?: string[];
  dominant_colors?: string[];
  existing_furniture?: Array<{
    name: string;
    style: string;
    condition: string;
  }>;
  lighting_level?: number;
  space_size?: 'small' | 'medium' | 'large';
  missing_elements?: string[];
  improvement_suggestions?: Array<{
    item: string;
    priority: 'high' | 'medium' | 'low';
    budget_level: string;
  }>;
  style_opportunities?: string[];
  summary?: any;
  raw_analysis?: string;
}

export interface ChatResponse {
  success: boolean;
  response: string;
  queryType?: string;
  products?: DatabaseProduct[];
  followUpSuggestions?: string[];
  metadata?: {
    contextAnalyzed?: boolean;
    furnitureExpertise?: boolean;
    personalizationApplied?: boolean;
  };
  error?: string;
}

export interface RoomAnalysisResponse {
  success: boolean;
  analysis: RoomAnalysis;
  suggestions: string;
  products: DatabaseProduct[];
  inspirations?: Array<{
    id: string;
    title: string;
    description: string;
    imageUrl: string;
    style_type: string;
  }>;
  uploaded_image?: string;
  processed_image?: string;
  metadata?: {
    timestamp: string;
    user_id?: string;
    budget_range?: string;
    image_processed: boolean;
    ai_vision_used: boolean;
  };
  error?: string;
  details?: string;
}

class ProductService {
  private static instance: ProductService;

  public static getInstance(): ProductService {
    if (!ProductService.instance) {
      ProductService.instance = new ProductService();
    }
    return ProductService.instance;
  }

  /**
   * Send a furniture-specific chat message to the AI expert
   */
  async sendFurnitureChat(
    message: string,
    userId?: string,
    context?: any
  ): Promise<ChatResponse> {
    console.log('🚀 Starting furniture chat request...');
    console.log('📍 API_BASE_URL:', API_BASE_URL);
    console.log('📝 Message:', message);
    console.log('⏱️ Timeout:', API_TIMEOUT);
    
    try {
      const requestPayload = {
        message,
        userId,
        context,
      };
      
      console.log('📤 Request payload:', JSON.stringify(requestPayload, null, 2));
      
      const response = await axios.post(
        `${API_BASE_URL}/furniture-chat`,
        requestPayload,
        {
          timeout: API_TIMEOUT,
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
      
      console.log('✅ Response received:', response.status);
      console.log('📥 Response data:', JSON.stringify(response.data, null, 2));

      return response.data;
    } catch (error) {
      console.error('❌ Furniture chat error details:');
      
      if (axios.isAxiosError(error)) {
        console.error('🌐 Network Error Details:');
        console.error('- Status:', error.response?.status);
        console.error('- Status Text:', error.response?.statusText);
        console.error('- URL:', error.config?.url);
        console.error('- Method:', error.config?.method);
        console.error('- Headers:', error.config?.headers);
        console.error('- Response Data:', error.response?.data);
        console.error('- Error Message:', error.message);
        console.error('- Error Code:', error.code);
        
        if (error.code === 'NETWORK_ERROR') {
          console.error('🚨 Network connection failed - check if backend server is accessible');
        }
        
        if (error.code === 'ECONNREFUSED') {
          console.error('🚨 Connection refused - backend server may be down');
        }
        
        if (error.response?.status === 404) {
          console.error('🚨 API endpoint not found - check URL configuration');
        }
        
        if (error.response?.status === 500) {
          console.error('🚨 Server error - backend may have crashed');
        }
      } else {
        console.error('❓ Non-Axios error:', error);
      }
      
      return {
        success: false,
        response: "I'm having trouble connecting to my furniture expertise system right now. As your D.E.K.O.R assistant, I can help with furniture selection, color schemes, layout advice, and style recommendations. Please try again in a moment!",
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Send a furniture-specific chat message with streaming response
   */
  async sendFurnitureChatStream(
    message: string,
    userId?: string,
    context?: any,
    onProgress?: (data: any) => void,
    onComplete?: (response: ChatResponse) => void,
    onError?: (error: any) => void
  ): Promise<void> {
    console.log('🌊 Starting streaming furniture chat request...');
    console.log('📍 API_BASE_URL:', API_BASE_URL);
    console.log('📝 Message:', message);
    console.log('⏱️ Timeout:', API_TIMEOUT);
    
    try {
      const requestPayload = {
        message,
        userId,
        context,
      };
      
      console.log('📤 Streaming request payload:', JSON.stringify(requestPayload, null, 2));
      
      const response = await fetch(`${API_BASE_URL}/furniture-chat-stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'text/event-stream',
        },
        body: JSON.stringify(requestPayload),
      });

      console.log('✅ Streaming response received:', response.status, response.statusText);

      if (!response.ok) {
        console.error('❌ Streaming HTTP error:', response.status, response.statusText);
        throw new Error(`HTTP error! status: ${response.status} - ${response.statusText}`);
      }

      const reader = response.body?.getReader();
      if (!reader) {
        console.error('❌ No response body reader available');
        throw new Error('No response body reader available');
      }

      console.log('🔄 Starting to read streaming response...');
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        
        if (done) {
          console.log('✅ Streaming completed');
          break;
        }

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || ''; // Keep incomplete line in buffer

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              console.log('📨 Received SSE data:', data.type, data);
              
              if (data.type === 'error') {
                console.error('❌ Stream error received:', data);
                onError?.(data);
                return;
              } else if (data.type === 'complete') {
                console.log('✅ Stream complete received:', data);
                onComplete?.(data);
                return;
              } else {
                onProgress?.(data);
              }
            } catch (parseError) {
              console.error('❌ Error parsing SSE data:', parseError, 'Raw line:', line);
            }
          }
        }
      }
    } catch (error) {
      console.error('❌ Furniture chat stream error details:');
      
      if (error instanceof TypeError) {
        console.error('🌐 Network/Fetch Error:', error.message);
        console.error('- This usually means network connectivity issues');
      } else {
        console.error('❓ Other streaming error:', error);
      }
      
      onError?.({
        success: false,
        response: "I'm having trouble connecting to my furniture expertise system right now. Please try again!",
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  /**
   * Analyze a room image with AI and get product recommendations
   */
  async analyzeRoomWithImage(
    imageUri: string,
    message: string = 'Please analyze this room and suggest furniture',
    userId?: string,
    budgetRange: 'low' | 'moderate' | 'high' = 'moderate'
  ): Promise<RoomAnalysisResponse> {
    try {
      // Create FormData for image upload
      const formData = new FormData();
      
      // Add image file
      formData.append('image', {
        uri: imageUri,
        type: 'image/jpeg',
        name: 'room-image.jpg',
      } as any);
      
      // Add other parameters
      formData.append('message', message);
      if (userId) formData.append('userId', userId);
      formData.append('budget', budgetRange);

      const response = await axios.post(
        `${API_BASE_URL}/analyze-room`,
        formData,
        {
          timeout: API_TIMEOUT + 15000, // Extra time for image processing
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      return response.data;
    } catch (error) {
      console.error('Room analysis error:', error);
      
      return {
        success: false,
        analysis: {
          room_type: 'unknown',
          summary: 'Unable to analyze image'
        },
        suggestions: "I'm having trouble analyzing your room image right now. Please ensure you have a good internet connection and try again. In the meantime, I can help with general furniture recommendations if you describe your space!",
        products: [],
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Send a simple chat message (fallback)
   */
  async sendSimpleChat(message: string): Promise<{ response: string }> {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/chat`,
        { message },
        {
          timeout: API_TIMEOUT - 10000,
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      return { response: response.data.response };
    } catch (error) {
      console.error('Simple chat error:', error);
      
      return {
        response: "I'm having trouble connecting to my knowledge base right now. As your interior design assistant, I can help with furniture selection, color schemes, layout advice, and style recommendations. Feel free to ask me anything about home decor!",
      };
    }
  }

  /**
   * Convert database product to furniture suggestion format
   */
  convertToFurnitureSuggestion(product: DatabaseProduct): any {
    return {
      name: product.title,
      description: product.description,
      price: `₹${product.price.toLocaleString()}`,
      image: product.imageUrl,
      // Enhanced properties
      id: product.id,
      category: product.category,
      style: product.style.join(', '),
      colors: product.colors,
      rating: product.rating,
      brand: product.brand,
      dimensions: product.dimensions,
      features: product.features,
      styling_tips: product.styling_tips,
      complementary_items: product.complementary_items,
      placement_suggestion: product.placement_suggestion,
      reasoning: product.reasoning,
      priority: product.priority,
    };
  }

  /**
   * Generate product link for sharing
   */
  generateProductLink(productId: string): string {
    return `decormate://product/${productId}`;
  }

  /**
   * Format product links in text
   */
  formatProductLinks(text: string, products: DatabaseProduct[]): string {
    let formattedText = text;
    
    products.forEach((product) => {
      const productLink = this.generateProductLink(product.id);
      const productMention = `[${product.title}]`;
      
      if (formattedText.includes(product.title)) {
        formattedText = formattedText.replace(
          product.title,
          `[${product.title}](${productLink})`
        );
      }
    });
    
    return formattedText;
  }

  /**
   * Extract product recommendations from chat response
   */
  extractProductRecommendations(chatResponse: ChatResponse): any[] {
    if (!chatResponse.products || chatResponse.products.length === 0) {
      return [];
    }

    return chatResponse.products.map(product => 
      this.convertToFurnitureSuggestion(product)
    );
  }
}

export default ProductService.getInstance();
