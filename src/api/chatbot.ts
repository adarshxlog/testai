import { GoogleGenerativeAI } from '@google/generative-ai';

const GEMINI_API_KEY = "AIzaSyAhfBQtEBR_7ibIoAedXAr9xGCfD8KbEOg";

const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

export async function sendChatMessage(
  message: string, 
  chatId: string, 
  previousMessages: Array<{sender: string, text: string}>
): Promise<string> {
  try {
    // Initialize the model
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-pro-exp-03-25' });
    
    // Format the conversation history for the model
    let prompt = "You are a helpful assistant. ";
    
    if (previousMessages && previousMessages.length) {
      prompt += "Previous conversation:\n\n";
      
      previousMessages.forEach(msg => {
        prompt += `${msg.sender === 'user' ? 'User' : 'Assistant'}: ${msg.text}\n`;
      });
      
      prompt += `\nUser: ${message}\n\nRespond as the Assistant:`;
    } else {
      prompt += `The user asks: "${message}"\n\nProvide a helpful response:`;
    }
    
    // Generate content
    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text();
    
    return text;
  } catch (error) {
    console.error('Error in chat:', error);
    return "Sorry, I couldn't process your request. Please try again.";
  }
}