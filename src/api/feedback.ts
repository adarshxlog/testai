import axios from "axios";

type FeedbackType = "incorrect" | "incomplete" | "irrelevant" | "other" | "";

export async function submitFeedback(
  chatId: string,
  messageId: number,
  userMessage: string | null,
  botMessage: string,
  feedbackType: FeedbackType,
  comment: string
): Promise<void> {
  try {
    const validToken = localStorage.getItem('token');
    
    await axios.post(
      `${import.meta.env.VITE_API_BASE_URL}/feedback`, 
      {
        chatId,
        messageId,
        userMessage,
        botMessage,
        feedbackType: feedbackType || "unspecified",
        comment,
        timestamp: new Date().toISOString()
      },
      {
        headers: { 
          Authorization: validToken,
          'Content-Type': 'application/json'
        }
      }
    );
  } catch (error) {
    console.error('Error submitting feedback:', error);
    throw error;
  }
}