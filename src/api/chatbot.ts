//@ts-nocheck
export interface ChatbotResponse {
  eventQuery: string | null;
  chatMessage: string;
  showChart: boolean;
  dataPeriod: {
    from_: string;
    to_: string;
  } | null;
  chartType: string | null;
}

export async function sendChatMessage(
  message: string,
  chatId: string,
  previousMessages: Array<{ sender: string; text: string }>
): Promise<ChatbotResponse> {
  try {
    const payload = {
      query: message,
      options: ""
    };

    const response = await fetch(`${import.meta.env.VITE_CHATBOT_BASE_URL}/chatbot`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: ChatbotResponse = await response.json();
    return data;
  } catch (error) {
    console.error('Error in chat request:', error);
    // Return a fallback response
    return {
      eventQuery: null,
      chatMessage: "Sorry, I couldn't process your request. Please try again.",
      showChart: false,
      dataPeriod: null,
      chartType: null
    };
  }
}