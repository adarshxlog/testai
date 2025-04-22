import React, { useState, useRef, useEffect, useCallback, useContext } from "react";
import { sendChatMessage, ChatbotResponse } from "../../api/chatbot";
import { ChatContext } from "../../context/ChatContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Send, 
  Loader2,
  Copy,
  Edit,
  RefreshCw,
  CheckCircle,
  MessageSquarePlus,
  BarChart,
  ThumbsUpIcon,
  ThumbsDownIcon
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Bar, Line, Pie } from "react-chartjs-2";
import Chart from "chart.js/auto";
import { CategoryScale } from "chart.js";

Chart.register(CategoryScale);

// Sample chart data detection pattern
const chartPattern = /```chart\s*\n([\s\S]*?)\n```/g;

const ChatbotPage: React.FC = () => {
  const { 
    currentChatId, 
    chats,
    setCurrentChatId,
    createNewChat, 
    chatMessages, 
    addMessage 
  } = useContext(ChatContext);
  
  const [input, setInput] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [editingMessageId, setEditingMessageId] = useState<number | null>(null);
  const [editText, setEditText] = useState<string>("");
  const [copiedMessageId, setCopiedMessageId] = useState<number | null>(null);
  const [showCharts, setShowCharts] = useState<boolean>(true);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [showDbLoader, setShowDbLoader] = useState<boolean>(false);
  const [dbLoadingMessageId, setDbLoadingMessageId] = useState<number | null>(null);
  
  // Get messages for current chat
  const messages = currentChatId ? (chatMessages[currentChatId] || []) : [];

  // Focus on input when chat changes
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, [currentChatId]);

  // If no chat is selected, create a new one
  useEffect(() => {
    if (!currentChatId) {
      createNewChat();
    }
  }, [currentChatId, createNewChat]);

  // Scroll to bottom when messages update
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Reset copied message indication after a delay
  useEffect(() => {
    if (copiedMessageId !== null) {
      const timer = setTimeout(() => {
        setCopiedMessageId(null);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [copiedMessageId]);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setInput(e.target.value);
    },
    []
  );

  const handleSend = useCallback(async () => {
    if (input.trim() === "" || isLoading || !currentChatId) return;
    
    // Check if we're editing a message
    if (editingMessageId !== null) {
      // If editing, we'll remove the original message and its response
      const originalMessageIndex = editingMessageId;
      const responseIndex = originalMessageIndex + 1;
      
      // Filter out the original message and its response if it exists
      // This is a simplified approach - ideally would be handled by ChatContext
      const updatedMessages = messages.filter((_, index) => 
        index !== originalMessageIndex && index !== responseIndex
      );
      
      // Reset editing state
      setEditingMessageId(null);
    }
    
    // Add user message (edited or new)
    const userMessage = { sender: "user", text: input };
    addMessage(currentChatId, userMessage);
    
    const currentInputValue = input;
    setInput("");
    setIsLoading(true);

    try {
      // Use API: sendChatMessage returns ChatbotResponse
      const botResponse: ChatbotResponse = await sendChatMessage(currentInputValue, currentChatId, messages);

      // Show database loader if eventQuery exists
      if (botResponse.eventQuery) {
        // Add initial message with loading state
        const initialMessageId = messages.length + 1; // +1 for the user message we just added
        setDbLoadingMessageId(initialMessageId);
        
        // Add a temporary message
        addMessage(currentChatId, { 
          sender: "bot", 
          text: botResponse.chatMessage 
        });

        setShowDbLoader(true);
        
        // Wait for 1.5 seconds
        await new Promise(resolve => setTimeout(resolve, 1500));
        setShowDbLoader(false);
        setDbLoadingMessageId(null);
      }

      // Compose final bot message text
      let botText = botResponse.chatMessage;
      if (botResponse.eventQuery) {
        botText += `\n\n[Executing Database Call]\n\`\`\`sql\n${botResponse.eventQuery}\n\`\`\``;
      }
      if (botResponse.showChart && botResponse.chartType && botResponse.dataPeriod) {
        botText += `\n\n[Chart Type: ${botResponse.chartType}] [Period: ${botResponse.dataPeriod.from_} to ${botResponse.dataPeriod.to_}]`;
      }

      // Replace the temporary message or add a new one
      if (botResponse.eventQuery) {
        // If we showed the loader, we need to update the message
        // This is a simplified approach as the ChatContext may not support direct updates
        // In a real implementation, you might want to update the message directly
        
        // For now, add another message with the complete content
        addMessage(currentChatId, { sender: "bot", text: botText });
      } else {
        // Regular response with no database query
        addMessage(currentChatId, { sender: "bot", text: botText });
      }
    } catch (error) {
      console.error("Error sending message:", error);
      addMessage(currentChatId, { 
        sender: "bot", 
        text: "Sorry, I encountered an error. Please try again." 
      });
    } finally {
      setIsLoading(false);
    }
  }, [input, currentChatId, messages, addMessage, isLoading, editingMessageId]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }, [handleSend]);

  const handleCopyText = useCallback((index: number, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedMessageId(index);
  }, []);

  // Update the handleStartEdit function to only edit inline
  const handleStartEdit = useCallback((index: number, text: string) => {
    // Set just the editText, not the input field value
    setEditText(text);
    
    // Store the message index being edited
    setEditingMessageId(index);
  }, []);

  // Update handleCancelEdit to only clear the editing state
  const handleCancelEdit = useCallback(() => {
    setEditingMessageId(null);
    setEditText("");
  }, []);

  // Update handleSaveEdit to handle the submission after editing
  const handleSaveEdit = useCallback(async () => {
    if (editingMessageId !== null && currentChatId && editText.trim()) {
      const originalMessageIndex = editingMessageId;
      const responseIndex = originalMessageIndex + 1;
      
      // Get a reference to all messages up to (but not including) the message being edited
      const previousMessages = messages.slice(0, originalMessageIndex);
      
      // Remove the original message and its response if it exists
      // Then add the edited message
      const userMessage = { sender: "user", text: editText };
      addMessage(currentChatId, userMessage);
      
      // Store the message for API call
      const currentInputValue = editText;
      
      // Clear editing state
      setEditingMessageId(null);
      setEditText("");
      setIsLoading(true);
      
      try {
        // Use API to get a new response
        const botResponse: ChatbotResponse = await sendChatMessage(currentInputValue, currentChatId, previousMessages);
        
        // Similar logic to handleSend
        // Show database loader if eventQuery exists
        if (botResponse.eventQuery) {
          const initialMessageId = messages.length + 1; 
          setDbLoadingMessageId(initialMessageId);
          
          // Add a temporary message
          addMessage(currentChatId, { 
            sender: "bot", 
            text: botResponse.chatMessage 
          });

          setShowDbLoader(true);
          
          // Wait for 1.5 seconds
          await new Promise(resolve => setTimeout(resolve, 1500));
          setShowDbLoader(false);
          setDbLoadingMessageId(null);
        }

        // Compose final bot message text
        let botText = botResponse.chatMessage;
        if (botResponse.eventQuery) {
          botText += `\n\n[Executing Database Call]\n\`\`\`sql\n${botResponse.eventQuery}\n\`\`\``;
        }
        if (botResponse.showChart && botResponse.chartType && botResponse.dataPeriod) {
          botText += `\n\n[Chart Type: ${botResponse.chartType}] [Period: ${botResponse.dataPeriod.from_} to ${botResponse.dataPeriod.to_}]`;
        }

        // Replace the temporary message or add a new one
        if (botResponse.eventQuery) {
          // For now, add another message with the complete content
          addMessage(currentChatId, { sender: "bot", text: botText });
        } else {
          // Regular response with no database query
          addMessage(currentChatId, { sender: "bot", text: botText });
        }
      } catch (error) {
        console.error("Error sending message:", error);
        addMessage(currentChatId, { 
          sender: "bot", 
          text: "Sorry, I encountered an error. Please try again." 
        });
      } finally {
        setIsLoading(false);
      }
    }
  }, [editingMessageId, editText, currentChatId, messages, addMessage, isLoading]);

  // Fix the regenerateResponse function to work with the API
  const handleRegenerateResponse = useCallback(async (index: number) => {
    if (!currentChatId || isLoading) return;
    
    // Get the user's message that came before this bot response
    if (index > 0 && messages[index-1].sender === "user") {
      const userMessage = messages[index-1].text;
      
      // Remove the current bot response and all subsequent messages
      const messagesToKeep = messages.slice(0, index);
      
      setIsLoading(true);
      
      try {
        // Use the API client to regenerate response
        const botResponse: ChatbotResponse = await sendChatMessage(
          userMessage, 
          currentChatId, 
          messagesToKeep
        );
        
        // Compose final bot message text
        let botText = botResponse.chatMessage;
        if (botResponse.eventQuery) {
          botText += `\n\n[Executing Database Call]\n\`\`\`sql\n${botResponse.eventQuery}\n\`\`\``;
        }
        if (botResponse.showChart && botResponse.chartType && botResponse.dataPeriod) {
          botText += `\n\n[Chart Type: ${botResponse.chartType}] [Period: ${botResponse.dataPeriod.from_} to ${botResponse.dataPeriod.to_}]`;
        }
        
        // Add new bot response
        addMessage(currentChatId, { sender: "bot", text: botText });
      } catch (error) {
        console.error("Error regenerating response:", error);
        addMessage(currentChatId, { 
          sender: "bot", 
          text: "Sorry, I encountered an error while regenerating the response." 
        });
      } finally {
        setIsLoading(false);
      }
    }
  }, [currentChatId, messages, addMessage, isLoading]);

  // Add separate handler functions for thumbs up/down
  const handleThumbsUp = useCallback((index: number) => {
    // Implement feedback logic here
    console.log("Thumbs up for message at index:", index);
    // You could send feedback to your API here
  }, []);

  const handleThumbsDown = useCallback((index: number) => {
    // Implement feedback logic here
    console.log("Thumbs down for message at index:", index);
    // You could send feedback to your API here
  }, []);

  // Function to parse chart data from message text
  const parseChartData = (text: string) => {
    try {
      const matches = Array.from(text.matchAll(chartPattern));
      if (!matches || matches.length === 0) return null;
      
      return matches.map(match => {
        const chartJson = match[1]; // Get the captured group
        return JSON.parse(chartJson);
      });
    } catch (error) {
      console.error("Error parsing chart data:", error);
      return null;
    }
  };

  // Function to render chart based on data
  const renderChart = (chartData: any) => {
    if (!chartData) return null;

    const { type, data, options } = chartData;
    
    const ChartComponent = type === 'bar' ? Bar : type === 'line' ? Line : Pie;
    
    return (
      <div className="w-full h-[300px] mt-4 mb-2 p-4 bg-white border border-gray-100 rounded-md shadow-sm">
        <ChartComponent data={data} options={{ 
          ...options, 
          maintainAspectRatio: false,
          responsive: true
        }} />
      </div>
    );
  };

  // Function to render message text with charts
  const renderMessageContent = (text: string) => {
    if (!showCharts) {
      return <div className="whitespace-pre-wrap text-base leading-relaxed">{text}</div>;
    }

    // Extract chart data
    const chartDataArray = parseChartData(text);
    
    if (!chartDataArray || chartDataArray.length === 0) {
      // No charts, just return the text
      return <div className="whitespace-pre-wrap text-base leading-relaxed">{text}</div>;
    }
    
    // Clean the text by removing the chart code blocks
    let cleanText = text;
    const chartBlocks = text.match(chartPattern) || [];
    chartBlocks.forEach(block => {
      cleanText = cleanText.replace(block, '');
    });
    
    // Trim any extra whitespace created by removing chart blocks
    cleanText = cleanText.trim();
    
    return (
      <>
        <div className="whitespace-pre-wrap text-base leading-relaxed">{cleanText}</div>
        {chartDataArray.map((chartData, idx) => (
          <div key={idx} className="mt-3">
            {renderChart(chartData)}
          </div>
        ))}
      </>
    );
  };

  const handleEditChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setEditText(e.target.value);
  }, []);

  return (
    <div className="flex flex-col h-full max-w-5xl mx-auto bg-white rounded-lg shadow-sm overflow-hidden">
      {/* Header with Chart Toggle */}
      <div className="py-3 px-6 border-b border-gray-100 flex justify-end">
        <Button
          variant={showCharts ? "default" : "outline"}
          size="sm"
          className="flex items-center gap-2"
          onClick={() => setShowCharts(!showCharts)}
        >
          <BarChart size={16} />
          <span>{showCharts ? "Hide Charts" : "Show Charts"}</span>
        </Button>
      </div>
      
      {/* Chat Messages Section */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-6 pb-4 space-y-6"
      >
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-6">
            <div className="rounded-full bg-primary/10 p-6">
              <MessageSquarePlus size={36} className="text-primary" />
            </div>
            <h2 className="text-2xl font-semibold">Start a new conversation</h2>
            <p className="text-muted-foreground max-w-md">
              Get expert guidance powered by AI. Ask any question to begin your conversation.
            </p>
          </div>
        ) : (
          messages.map((message, index) => (
            <div
              key={index}
              className={cn(
                "flex",
                message.sender === "user" ? "justify-end" : "justify-start"
              )}
            >
              <div className={cn(
                "max-w-[85%] group",
                message.sender === "user" ? "sm:max-w-[70%]" : "sm:max-w-[75%]"
              )}>
                <Card
                  className={cn(
                    "p-4 shadow-sm",
                    message.sender === "user" 
                      ? "bg-primary text-primary-foreground rounded-tr-none" 
                      : "bg-gray-100 rounded-tl-none"
                  )}
                >
                  {editingMessageId === index ? (
                    <div className="space-y-2">
                      <textarea
                        value={editText}
                        onChange={handleEditChange}
                        className="w-full p-3 border rounded-md bg-white text-gray-900 min-h-[40px] text-base"
                        style={{ height: 'auto' }}
                        autoFocus
                      />
                      <div className="flex justify-end space-x-2">
                        <Button size="sm" variant="outline" onClick={handleCancelEdit}>
                          Cancel
                        </Button>
                        <Button size="sm" variant="default" onClick={handleSaveEdit}>
                          Save
                        </Button>
                      </div>
                    </div>
                  ) : (
                    message.sender === "bot" && showDbLoader && dbLoadingMessageId === index ? (
                      <div className="space-y-2">
                        <div className="whitespace-pre-wrap text-base leading-relaxed">
                          {message.text}
                        </div>
                        <div className="flex items-center space-x-2 text-primary mt-2 bg-primary/10 p-2 rounded-md">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span className="font-medium">Looking into Database...</span>
                        </div>
                      </div>
                    ) : (
                      message.sender === "bot" 
                        ? renderMessageContent(message.text)
                        : <div className="whitespace-pre-wrap text-base leading-relaxed">{message.text}</div>
                    )
                  )}
                </Card>
                
                {/* Action buttons based on sender type */}
                {/* For user messages: only show edit button */}
                {message.sender === "user" && !editingMessageId && (
                  <div className="flex justify-end mt-1 px-4 space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-7 w-7 rounded-full bg-gray-50 hover:bg-gray-200" 
                      onClick={() => handleStartEdit(index, message.text)}
                    >
                      <Edit size={14} />
                      <span className="sr-only">Edit</span>
                    </Button>
                  </div>
                )}
                
                {/* For bot messages: show copy and regenerate buttons, plus feedback */}
                {message.sender === "bot" && !editingMessageId && !showDbLoader && (
                  <div className="flex justify-end mt-1 px-4 space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-7 w-7 rounded-full bg-gray-50 hover:bg-gray-200" 
                      onClick={() => handleCopyText(index, message.text)}
                    >
                      {copiedMessageId === index ? (
                        <CheckCircle size={14} className="text-green-600" />
                      ) : (
                        <Copy size={14} />
                      )}
                      <span className="sr-only">Copy</span>
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-7 w-7 rounded-full bg-gray-50 hover:bg-gray-200" 
                      onClick={() => handleRegenerateResponse(index)}
                      disabled={isLoading}
                    >
                      <RefreshCw size={14} className={isLoading ? "animate-spin" : ""} />
                      <span className="sr-only">Regenerate</span>
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-7 w-7 rounded-full bg-gray-50 hover:bg-gray-200" 
                      onClick={() => handleThumbsUp(index)}
                    >
                      <ThumbsUpIcon size={14} />
                      <span className="sr-only">Thumbs Up</span>
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-7 w-7 rounded-full bg-gray-50 hover:bg-gray-200" 
                      onClick={() => handleThumbsDown(index)}
                    >
                      <ThumbsDownIcon size={14} />
                      <span className="sr-only">Thumbs Down</span>
                    </Button>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
        
        {isLoading && (
          <div className="flex justify-start">
            <Card className="max-w-[75%] p-3 bg-gray-100 flex items-center space-x-2 rounded-tl-none">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Thinking...</span>
            </Card>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="py-4 px-6 border-t border-gray-100 bg-white">
        <div className="flex items-center gap-2 bg-gray-50 rounded-lg p-1 pr-2 border border-gray-200 shadow-sm">
          <Input
            ref={inputRef}
            placeholder="Type your message..."
            value={input}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            disabled={isLoading}
            className="flex-1 py-3 px-4 text-base border-none focus-visible:ring-0 focus-visible:ring-offset-0 bg-transparent"
          />
          <Button 
            onClick={handleSend} 
            disabled={isLoading || !input.trim()}
            className="rounded-lg"
            size="sm"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            <span className="ml-2">Send</span>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ChatbotPage;
