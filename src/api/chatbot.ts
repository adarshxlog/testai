//@ts-nocheck
export interface ChatbotResponse {
  data: any[];
  chatMessage: string;
  toFormat: boolean;
  showChart: boolean;
  dataPeriod: {
    from_: string;
    to_: string;
  } | null;
  chartType: string | null;
  relevantColumns: string[];
  xAxis: string | string[] | null;
  yAxis: string | string[] | null;
  series: string | string[] | null;
  interval: string | null;
  has_explicit_limit: boolean;
  error?: string;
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

    const token = localStorage.getItem('token');
    const apiUrl = `${import.meta.env.VITE_API_BASE_URL}/queryDB/chat-query`;
    
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': token || '',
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
      data: [],
      chatMessage: "Sorry, I couldn't process your request. Please try again.",
      toFormat: false,
      showChart: false,
      dataPeriod: null,
      chartType: null,
      relevantColumns: [],
      xAxis: null,
      yAxis: null,
      series: null,
      interval: null,
      has_explicit_limit: false
    };
  }
}