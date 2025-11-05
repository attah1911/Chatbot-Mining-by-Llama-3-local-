const ollama = require('ollama').Ollama;

class AIService {
  constructor() {
    this.client = new ollama({ host: process.env.OLLAMA_HOST || 'http://localhost:11434' });
    this.model = process.env.OLLAMA_MODEL || 'llama3.2:3b';
  }

  async generateResponse(userMessage, userRole, conversationHistory = [], miningData = null) {
    try {
      const context = this.buildContext(userRole, miningData);
      const messages = this.buildMessages(context, conversationHistory, userMessage);

      const response = await this.client.chat({
        model: this.model,
        messages: messages,
        stream: false,
        options: {
          temperature: 0.7,
          top_p: 0.9,
          max_tokens: 500
        }
      });

      return response.message.content;
    } catch (error) {
      console.error('AI Service Error:', error.message);
      return this.getFallbackResponse(userRole);
    }
  }

  buildContext(userRole, miningData) {
    const baseContext = `You are an AI assistant specialized in mining operations. 
You provide practical, safety-focused recommendations based on industry best practices.
Always prioritize safety, efficiency, and environmental considerations.`;

    let roleContext = '';
    
    if (userRole === 'mine_planner') {
      roleContext = `
Your focus areas as Mine Planner assistant:
- Equipment optimization and maintenance scheduling
- Production planning and resource allocation
- Safety protocols and risk assessment
- Geological and operational constraints
- Cost-effectiveness of mining operations`;
    } else if (userRole === 'shipping_planner') {
      roleContext = `
Your focus areas as Shipping Planner assistant:
- Logistics and transport optimization
- Loading and scheduling coordination
- Fleet management and route planning
- Inventory and stockpile management
- Delivery timelines and efficiency`;
    }

    let dataContext = '';
    if (miningData) {
      dataContext = `\n\nCurrent Mining Conditions Data:\n${JSON.stringify(miningData, null, 2)}`;
    }

    return baseContext + roleContext + dataContext;
  }

  buildMessages(context, conversationHistory, userMessage) {
    const messages = [
      { role: 'system', content: context }
    ];

    const recentHistory = conversationHistory.slice(-10);
    recentHistory.forEach(msg => {
      messages.push({
        role: msg.sender === 'user' ? 'user' : 'assistant',
        content: msg.content
      });
    });

    messages.push({
      role: 'user',
      content: userMessage
    });

    return messages;
  }

  getFallbackResponse(userRole) {
    const fallbacks = {
      mine_planner: "I apologize, but I'm currently unable to process your request. Please ensure your question is related to mine planning, equipment management, or safety protocols. Try asking about specific operational concerns.",
      shipping_planner: "I apologize, but I'm currently unable to process your request. Please ensure your question is related to shipping logistics, transport planning, or inventory management. Try asking about specific logistical challenges."
    };

    return fallbacks[userRole] || "I apologize, but I'm currently experiencing technical difficulties. Please try again later.";
  }

  async checkHealth() {
    try {
      const response = await this.client.list();
      return { status: 'healthy', models: response.models };
    } catch (error) {
      return { status: 'unhealthy', error: error.message };
    }
  }
}

module.exports = new AIService();
