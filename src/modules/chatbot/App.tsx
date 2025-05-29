import React, { useState, useRef, useEffect, useCallback, useContext } from "react";
import { sendChatMessage, ChatbotResponse } from "../../api/chatbot";
import { ChatContext } from "../../contexts/ChatContext";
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
  ThumbsUpIcon,
  ThumbsDownIcon,
  Share2,
  MessageSquare,
  Star, // Add Star icon for favorites
  StarOff, // Add StarOff icon
  FileText, // Add FileText icon for export
  Settings // Add Settings icon for toolbar options
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import axios from "axios";
import ElementRenderer from "../reportBuilder/ElementRenderer";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import FeedbackDialog from "@/components/FeedbackDialog";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
// import { useToast } from "@/components/ui/use-toast";
import { useToast } from "@/hooks/use-toast";

const ChatbotPage: React.FC = () => {
  const { 
    chats, 
    currentChatId, 
    setChats, 
    setCurrentChatId, 
    createNewChat,
    chatMessages,
    setChatMessages,
    addMessage,
    deleteChat
  } = useContext(ChatContext);
  
  // Add state for PDF export
  const [exportingPdf, setExportingPdf] = useState<boolean>(false);
  
  // Add state for favorites
  const [favoriteMessages, setFavoriteMessages] = useState<Record<string, boolean>>(() => {
    const saved = localStorage.getItem('favoriteMessages');
    return saved ? JSON.parse(saved) : {};
  });
  
  // Existing state variables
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
  const [chartData, setChartData] = useState<Record<number, any>>({});
  const [fetchingChartData, setFetchingChartData] = useState<Record<number, boolean>>({});
  const chatContentRef = useRef<HTMLDivElement>(null);
  const chartContainerRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const [feedbackOpen, setFeedbackOpen] = useState<boolean>(false);
  const [showFavorites, setShowFavorites] = useState<boolean>(false);
  const [feedbackMessageId, setFeedbackMessageId] = useState<number | null>(null);
  const [messageFeedback, setMessageFeedback] = useState<Record<string, any>>(() => {
    const saved = localStorage.getItem('messageFeedback');
    return saved ? JSON.parse(saved) : {};
  });
  const toast = useToast();
  
  // Get messages for current chat
  const messages = currentChatId ? (chatMessages[currentChatId] || []) : [];

  // Save favorite messages to localStorage when it changes
  useEffect(() => {
    localStorage.setItem('favoriteMessages', JSON.stringify(favoriteMessages));
  }, [favoriteMessages]);

  // Save feedback data to localStorage when it changes
  useEffect(() => {
    localStorage.setItem('messageFeedback', JSON.stringify(messageFeedback));
  }, [messageFeedback]);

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

  // Function to toggle favorite status for a message
  const handleToggleFavorite = useCallback((index: number) => {
    if (!currentChatId) return;
    
    const messageKey = `${currentChatId}-${index}`;
    setFavoriteMessages(prev => ({
      ...prev,
      [messageKey]: !prev[messageKey]
    }));
  }, [currentChatId]);

  // Update handleSend to reset chart data for new messages
  const handleSend = useCallback(async () => {
    if (input.trim() === "" || isLoading || !currentChatId) return;
    
    // Reset editing state if needed
    if (editingMessageId !== null) {
      setEditingMessageId(null);
    }
    
    // Add user message
    const userMessage = { sender: "user", text: input };
    addMessage(currentChatId, userMessage);
    
    const currentInputValue = input;
    setInput("");
    setIsLoading(true);

    try {
      const newBotMessageIndex = messages.length + 1; 
      setChartData(prev => {
        const newChartData = { ...prev };
        delete newChartData[newBotMessageIndex];
        return newChartData;
      });
      
      const botResponse: ChatbotResponse = await sendChatMessage(currentInputValue, currentChatId, messages);

      // Show database loader if eventQuery exists
      if (botResponse.eventQuery) {
        // Add initial message with loading state
        const initialMessageId = messages.length + 1; // +1 for the user message we just added
        setDbLoadingMessageId(initialMessageId);
        
        setShowDbLoader(true);
        
        await new Promise(resolve => setTimeout(resolve, 1200));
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

      // Add the bot message (in all cases, whether there's a chart or not)
      addMessage(currentChatId, { sender: "bot", text: botText });
      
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
        
        // Show database loader if eventQuery exists
        if (botResponse.eventQuery) {
          const initialMessageId = messages.length + 1; 
          setDbLoadingMessageId(initialMessageId);
          
          // We'll show the loading state only, without adding a temporary message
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

        // Add the bot message (in all cases, whether there's a chart or not)
        addMessage(currentChatId, { sender: "bot", text: botText });
        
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

  // Fix the regenerateResponse function to replace the existing response
  const handleRegenerateResponse = useCallback(async (index: number) => {
    if (!currentChatId || isLoading) return;
    
    // Get the user's message that came before this bot response
    if (index > 0 && messages[index-1].sender === "user") {
      const userMessage = messages[index-1].text;
      
      // Get previous context messages (excluding the current response)
      const previousMessages = messages.slice(0, index);
      
      // Remove the bot response at this index
      if (chatMessages[currentChatId]) {
        // Make a copy of the current messages
        const updatedMessages = [...chatMessages[currentChatId]];
        
        // Remove the message at the specified index
        updatedMessages.splice(index, 1);
        
        // Update the chat messages directly
        setChatMessages({
          ...chatMessages,
          [currentChatId]: updatedMessages
        });
      }
      
      setIsLoading(true);
      
      try {
        // Use the API client to regenerate response
        const botResponse: ChatbotResponse = await sendChatMessage(
          userMessage, 
          currentChatId, 
          previousMessages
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
  }, [currentChatId, messages, chatMessages, setChatMessages, addMessage, isLoading]);

  // Add separate handler functions for thumbs up/down
  const handleThumbsUp = useCallback((index: number) => {
    // Implement feedback logic here
    console.log("Thumbs up for message at index:", index);
    // You could send feedback to your API here
  }, []);

  const handleThumbsDown = useCallback((index: number) => {
    setFeedbackMessageId(index);
    setFeedbackOpen(true);
  }, []);

  // Add a function to execute SQL and prepare chart data
  const executeQueryAndPrepareChart = useCallback(async (sql: string, messageId: number) => {
    if (!sql) return;
    
    if (fetchingChartData[messageId]) {
      console.log(`Already fetching chart data for message ${messageId}, skipping`);
      return;
    }
    
    if (chartData[messageId] !== undefined) {
      console.log(`Message ${messageId} already has chart data, skipping`);
      return;
    }
    
    // Extract chartType and dataPeriod from the message text using regex
    const message = messages[messageId];
    let extractedChartType: string | null = null;
    let dateFrom: string | null = null;
    let dateTo: string | null = null;
    
    if (message && message.text) {
      // Extract chart type
      const chartTypeMatch = message.text.match(/\[Chart Type:\s*(.*?)\]/);
      if (chartTypeMatch && chartTypeMatch[1]) {
        extractedChartType = chartTypeMatch[1].trim();
        console.log(`Extracted chart type from message: ${extractedChartType}`);
      }
      
      // Extract date period
      const periodMatch = message.text.match(/\[Period:\s*(.*?)\s+to\s+(.*?)\]/);
      if (periodMatch && periodMatch[1] && periodMatch[2]) {
        dateFrom = periodMatch[1].trim();
        dateTo = periodMatch[2].trim();
        console.log(`Extracted date period from message: ${dateFrom} to ${dateTo}`);
      }
    }
    
    console.log(`Starting to fetch chart data for message ${messageId}`);
    setFetchingChartData(prev => ({ ...prev, [messageId]: true }));
    
    try {
      const apiUrl = `${import.meta.env.VITE_API_BASE_URL}/queryDB/execute-raw-sql`;
      const validToken = localStorage.getItem('token');
      
      const response = await axios.post(apiUrl, 
        { sql }, 
        { 
          headers: { 
            Authorization: validToken,
            'Content-Type': 'application/json'
          } 
        }
      );
      
      // Extract data from the API response format
      const responseData = response.data;
      let data = responseData?.data;
      
      // Handle case when data is undefined, null, empty array, or not an array
      if (!data || !Array.isArray(data) || data.length === 0) {
        console.log(`No data returned from SQL query for message ${messageId}`);
        // Mark this specific message as processed with null
        setChartData(prev => ({
          ...prev,
          [messageId]: null
        }));
        return;
      }

      console.log(`Data received for message ${messageId}:`, data.length, "rows");
      
      // IMPORTANT FIX: Properly identify date columns
      const dataColumns = Object.keys(data[0]);
      const dateColumns = dataColumns.filter(col => {
        const value = String(data[0][col]);
        // More strict date detection - check for ISO date format or specific patterns
        return (
          value && 
          typeof value === 'string' && 
          (
            // Check for ISO date format
            /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(value) || 
            // Check for YYYY-MM-DD format
            /^\d{4}-\d{2}-\d{2}$/.test(value) ||
            // Check for MM/DD/YYYY format
            /^\d{2}\/\d{2}\/\d{4}$/.test(value)
          )
        );
      });
      
      console.log(`Identified date columns: ${dateColumns.join(', ') || 'none'}`);
      
      // Sort data by date column if one exists
      if (dateColumns.length > 0) {
        const dateColumn = dateColumns[0]; // Use the first date column for sorting
        console.log(`Sorting data by date column: ${dateColumn}`);
        
        data.sort((a, b) => {
          const dateA = new Date(a[dateColumn]);
          const dateB = new Date(b[dateColumn]);
          return dateA.getTime() - dateB.getTime(); // Ascending order
        });
        
        console.log(`Data sorted by ${dateColumn} in ascending order`);
      }
      
      // Only apply date filtering if we actually have date columns
      if (dateFrom && dateTo && dateColumns.length > 0) {
        const fromDate = new Date(dateFrom);
        const toDate = new Date(dateTo);
        
        const dateColumn = dateColumns[0]; // Use the first date column for filtering
        const originalCount = data.length;
        
        data = data.filter(row => {
          const rowDate = new Date(row[dateColumn]);
          return rowDate >= fromDate && rowDate <= toDate;
        });
        
        console.log(`Filtered data from ${originalCount} to ${data.length} rows within date range ${dateFrom} to ${dateTo}`);
      } else if (dateFrom && dateTo) {
        console.log(`Date range specified (${dateFrom} to ${dateTo}) but no date columns found in data, skipping filtering`);
      }
      
      // Handle case when filtered data is empty
      if (data.length === 0) {
        console.log(`No data available after date filtering for message ${messageId}`);
        setChartData(prev => ({
          ...prev,
          [messageId]: null
        }));
        return;
      }
      
      // Analyze the data to find suitable columns for x and y axes
      const columns = Object.keys(data[0]);
      
      // Find numerical columns (suitable for Y-axis)
      const numericColumns = columns.filter(col => {
        const value = data[0][col];
        // Use isNaN(parseFloat()) to check if string can be parsed as a number
        return typeof value !== 'boolean' && !isNaN(parseFloat(value)) && 
          // Ensure it's not actually a date column
          !dateColumns.includes(col);
      });
      
      console.log(`Identified numeric columns: ${numericColumns.join(', ') || 'none'}`);
      
      // Non-numeric columns that can be used for X-axis
      const textColumns = columns.filter(col => 
        !numericColumns.includes(col) && 
        !dateColumns.includes(col)
      );
      
      console.log(`Identified text columns: ${textColumns.join(', ') || 'none'}`);
      
      // Choose X-axis: Prefer dates, then text, then numeric if nothing else
      const xAxisColumn = dateColumns[0] || textColumns[0] || columns[0];
      console.log(`Selected X-axis column: ${xAxisColumn}`);
      
      // Y-axis must be numeric only
      const yAxisColumns = numericColumns.length > 0 ? 
        numericColumns.slice(0, 3) : // Take up to 3 numeric columns if available
        []; // Or empty if no numeric columns
      
      console.log(`Selected Y-axis columns: ${yAxisColumns.join(', ') || 'none'}`);
      
      // If no Y-axis columns, we can't create a chart
      if (yAxisColumns.length === 0) {
        console.log("No numeric columns found for Y-axis in message ID", messageId);
        setChartData(prev => ({
          ...prev,
          [messageId]: null
        }));
        return;
      }

      // Use the extracted chartType from message if available, otherwise fall back to detection
      const chartType = extractedChartType || detectAppropriateChartType(xAxisColumn, yAxisColumns, data);
      console.log(`Using chart type: ${chartType} for message ${messageId}`);
      
      // Format the chart data according to the ElementRenderer's expected format
      const formattedData = {
        labels: data.map(row => {
          if (dateColumns.includes(xAxisColumn)) {
            const date = new Date(row[xAxisColumn]);
            if (isNaN(date.getTime())) {
              return String(row[xAxisColumn]); // Handle invalid dates
            }
            const day = date.getDate().toString().padStart(2, '0');
            const month = (date.getMonth() + 1).toString().padStart(2, '0');
            const year = date.getFullYear().toString().slice(-2);
            return `${day}/${month}/${year}`; // DD/MM/YY format for consistency
          }
          return String(row[xAxisColumn]);
        }),
        datasets: yAxisColumns.map((col, idx) => ({
          label: col,
          data: data.map(row => parseFloat(row[col]) || 0),
          backgroundColor: getChartColor(idx, 0.7),
          borderColor: getChartColor(idx, 1),
          borderWidth: 1
        }))
      };
      
      // Create a unique ID for this chart instance
      const chartInstanceId = `chart-${messageId}-${Date.now()}`;
      
      // Store chart data with all necessary info and a timestamp to ensure uniqueness
      setChartData(prev => ({ 
        ...prev, 
        [messageId]: { 
          id: chartInstanceId,
          data: formattedData,
          type: chartType,
          rawData: data,
          xAxisColumn,
          yAxisColumns,
          sql: sql,
          timestamp: Date.now(),
          datePeriod: dateFrom && dateTo ? { from: dateFrom, to: dateTo } : null
        } 
      }));
      
      console.log(`Chart data generated for message ${messageId} with ${data.length} rows`);
      
    } catch (error) {
      console.error(`Error executing SQL query for message ${messageId}:`, error);
      // Mark this specific message as having an error
      setChartData(prev => ({
        ...prev,
        [messageId]: null
      }));
    } finally {
      setFetchingChartData(prev => ({ ...prev, [messageId]: false }));
    }
  }, [messages, chartData, fetchingChartData]);

  // Helper function to detect appropriate chart type
  const detectAppropriateChartType = (xAxisColumn, yAxisColumns, data) => {
    const isDateLike = data.some(row => 
      row[xAxisColumn] && !isNaN(Date.parse(String(row[xAxisColumn])))
    );
    
    const uniqueValuesCount = new Set(data.map(row => row[xAxisColumn])).size;
    
    const hasMultipleSeries = yAxisColumns.length > 1;
    
    if (isDateLike) {
      return 'line'; 
    } else if (uniqueValuesCount <= 10 && !hasMultipleSeries) {
      return 'pie'; 
    } else {
      return 'bar'; 
    }
  };

  // Helper function to get chart colors
  const getChartColor = (index, alpha) => {
    const colors = [
      `rgba(75, 192, 192, ${alpha})`,
      `rgba(255, 99, 132, ${alpha})`,
      `rgba(54, 162, 235, ${alpha})`,
      `rgba(255, 159, 64, ${alpha})`,
      `rgba(153, 102, 255, ${alpha})`,
    ];
    return colors[index % colors.length];
  };

  // First, move the SQL query detection logic outside of renderMessageContent
  // Create a mapping between message IDs and SQL queries
  const [messageQueries, setMessageQueries] = useState<Record<number, string>>({});

  // Update the useEffect that triggers SQL queries to better handle message processing
  useEffect(() => {
    // Skip if no messages
    if (messages.length === 0) return;
    
    // Track which messages have had SQL queries processed in this render cycle
    const processedThisCycle = new Set<number>();
    
    // Process all messages to find SQL queries
    messages.forEach((message, index) => {
      // Only process if:
      // 1. It's a bot message
      // 2. We haven't already processed it in this cycle
      // 3. We don't have chart data for it yet or we haven't explicitly marked it as null
      // 4. We're not currently fetching data for it
      if (message.sender === "bot" && 
          !processedThisCycle.has(index) && 
          chartData[index] === undefined && // Only if we haven't processed it at all
          !fetchingChartData[index]) {
        
        const sqlMatch = message.text?.match(/```sql\n([\s\S]*?)\n```/);
        const sqlQuery = sqlMatch ? sqlMatch[1].trim() : null;
        
        if (sqlQuery) {
          processedThisCycle.add(index);
          console.log(`Found SQL query in message ${index}:`, sqlQuery.substring(0, 50) + "...");
          
          // Execute the query without checking for duplicates - each message should process its own query
          executeQueryAndPrepareChart(sqlQuery, index);
        }
      }
    });
  }, [messages, chartData, fetchingChartData, executeQueryAndPrepareChart]);

  // Enhanced renderMessageContent function for better PDF export
  const renderMessageContent = (text: string, messageId: number) => {
    // Guard against undefined or null text
    if (!text) {
      return <div className="text-red-500">Something went wrong. Please try again!</div>;
    }

    if (!showCharts) {
      return <div className="whitespace-pre-wrap text-base leading-relaxed">{text}</div>;
    }

    // Extract SQL query
    const sqlMatch = text.match(/```sql\n([\s\S]*?)\n```/);
    const sqlQuery = sqlMatch ? sqlMatch[1] : null;
    
    // Clean the text by removing SQL blocks including the "[Executing Database Call]" label
    let cleanText = text;
    if (sqlQuery) {
      const sqlBlockRegex = /\[Executing Database Call\]\n```sql\n[\s\S]*?\n```/;
      cleanText = cleanText.replace(sqlBlockRegex, '');
    }
    
    // Remove chart type and period info if present
    const chartInfoRegex = /\[Chart Type:.*?\]/g;
    cleanText = cleanText.replace(chartInfoRegex, '');
    const periodInfoRegex = /\[Period:.*?\]/g;
    cleanText = cleanText.replace(periodInfoRegex, '');
    
    // Trim any extra whitespace
    cleanText = cleanText.trim();
    
    return (
      <>
        <div className="whitespace-pre-wrap text-base leading-relaxed">{cleanText}</div>
        
        {/* Only show loading spinner while actually fetching chart data */}
        {fetchingChartData[messageId] && (
          <div className="mt-3 p-4 bg-gray-50 border border-gray-200 rounded-md flex items-center justify-center">
            <Loader2 className="h-5 w-5 animate-spin mr-2" />
            <span>Generating chart from database query...</span>
          </div>
        )}
        
        {/* Show "No data" message when query returned no data (explicitly set to null) */}
        {!fetchingChartData[messageId] && sqlQuery && chartData[messageId] === null && (
          <div className="mt-3 p-6 bg-gray-50 border border-gray-200 rounded-md flex flex-col items-center justify-center">
            <div className="text-gray-400 mb-2">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M21 21L3 3M10.5 10.5L13.5 13.5M10.5 13.5L13.5 10.5M12 6.5C16.14 6.5 19.5 9.86 19.5 14C19.5 18.14 16.14 21.5 12 21.5C7.86 21.5 4.5 18.14 4.5 14C4.5 9.86 7.86 6.5 12 6.5Z" 
                      stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <p className="text-gray-600 text-center">No data was found for this query.</p>
          </div>
        )}
        
        {/* Only render chart when data is actually available (not null) */}
        {chartData[messageId] && chartData[messageId] !== null && (
          <div className="mt-3 border border-gray-200 rounded-md overflow-hidden pdf-chart" style={{ height: '300px' }}>
            <ElementRenderer 
              key={chartData[messageId].id} // Use unique key to prevent sharing between charts
              element={{
                id: chartData[messageId].id,
                type: chartData[messageId].type,
                chartData: chartData[messageId].data,
                axisInfo: {
                  xAxis: [{ path: `.${chartData[messageId].xAxisColumn}` }],
                  yAxis: chartData[messageId].yAxisColumns.map(col => ({ path: `.${col}` }))
                },
                size: { width: '100%', height: '100%' },
                isChatbotChart: true // Explicitly mark as chatbot chart
              }} 
              onUpdate={() => {}} 
            />
          </div>
        )}
      </>
    );
  };

  const handleEditChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setEditText(e.target.value);
  }, []);

  // Function to export chat as PDF with charts rendered directly
  const handleExportPDF = useCallback(async () => {
    if (messages.length === 0) return;
    
    try {
      setExportingPdf(true);
      
      // Create a PDF with appropriate dimensions
      const pdf = new jsPDF('p', 'pt', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const pageMargin = 40;
      
      // Add a title to the PDF
      const currentChat = chats.find(chat => chat.id === currentChatId);
      const chatTitle = currentChat ? currentChat.title : 'Chat Export';
      
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(16);
      pdf.text(chatTitle, 40, 40);
      
      // Add export date
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(10);
      const exportDate = new Date().toLocaleDateString();
      pdf.text(`Exported on: ${exportDate}`, 40, 60);
      
      let yPosition = 90; // Start position after title
      const lineHeight = 14; // Text line height
      const maxWidth = pdfWidth - 2 * pageMargin; // Maximum width for text

      // Process each message
      for (let i = 0; i < messages.length; i++) {
        const message = messages[i];
        
        // Add some space between messages
        yPosition += 10;
        
        // Calculate estimated message height
        let messageText = message.text;
        if (message.sender === "bot") {
          // Clean the text for bot messages
          const sqlBlockRegex = /\[Executing Database Call\]\n```sql\n[\s\S]*?\n```/g;
          messageText = messageText.replace(sqlBlockRegex, '');
          
          const chartInfoRegex = /\[Chart Type:.*?\]/g;
          messageText = messageText.replace(chartInfoRegex, '');
          const periodInfoRegex = /\[Period:.*?\]/g;
          messageText = messageText.replace(periodInfoRegex, '');
          
          messageText = messageText.trim();
        }
        
        // Split text into lines that fit within page width
        const textLines = pdf.splitTextToSize(messageText, 
          message.sender === "user" ? maxWidth * 0.7 : maxWidth * 0.8);
        
        // Calculate approximate text height
        const textHeight = textLines.length * lineHeight + 20; // Add some margin
        
        // Check if we need a new page
        if (yPosition + textHeight > pdfHeight - pageMargin) {
          pdf.addPage();
          yPosition = pageMargin;
        }
        
        // Set text color based on sender
        pdf.setTextColor(message.sender === "user" ? 50 : 80);
        
        // Add sender label
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(12);
        
        // Position the text based on sender (right or left aligned)
        if (message.sender === "user") {
          pdf.text("You:", pdfWidth - pageMargin - 30, yPosition, { align: "right" });
        } else {
          pdf.text("AI Assistant:", pageMargin, yPosition);
        }
        
        yPosition += lineHeight + 5; // Move to next line after sender label
        
        // Set normal font for message content
        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(11);
        
        // Add the text with proper alignment
        if (message.sender === "user") {
          // Right align for user messages
          pdf.text(textLines, pdfWidth - pageMargin, yPosition, { align: "right" });
        } else {
          // Left align for bot messages
          pdf.text(textLines, pageMargin, yPosition);
        }
        
        // Update yPosition based on number of text lines
        yPosition += textLines.length * lineHeight + 10;
        
        // Check if this message has a chart
        const hasChart = message.sender === "bot" && 
                        chartData[i] && 
                        chartData[i] !== null;
        
        // If this message has a chart, render it directly
        if (hasChart) {
          // Check if we need a new page for the chart
          if (yPosition + 280 > pdfHeight - pageMargin) { // Reduced height requirement
            pdf.addPage();
            yPosition = pageMargin + 20; // Add some margin at the top
          }
          
          // Add caption for the chart
          pdf.setFont("helvetica", "italic");
          pdf.setFontSize(10);
          pdf.setTextColor(100);
          const chartCaption = `Chart for query results:`;
          pdf.text(chartCaption, pageMargin, yPosition);
          
          yPosition += lineHeight + 5;
          
          try {
            // Create canvas element with higher resolution for chart rendering
            const canvas = document.createElement('canvas');
            
            // Set higher resolution but maintain the aspect ratio from the UI
            const scale = window.devicePixelRatio * 1.5; // Slightly reduced scaling for better fit
            
            // Use a 16:9 aspect ratio which is common for charts
            canvas.width = 1600; 
            canvas.height = 900;
            canvas.style.width = '800px'; 
            canvas.style.height = '450px';
            document.body.appendChild(canvas);

            // Set canvas context to have higher resolution
            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.scale(scale, scale); // Scale the context for higher resolution
            }
            
            // Import Chart.js dynamically
            const { Chart, registerables } = await import('chart.js');
            // Make sure all necessary controllers and plugins are registered
            Chart.register(...registerables);
            
            // Get chart configuration from the chartData
            const chart = new Chart(canvas, {
              type: chartData[i].type, // Use the stored chart type
              data: chartData[i].data, // Use the stored data
              options: {
                responsive: false, // Don't resize - we're setting explicit dimensions
                animation: false,  // No animation needed for export
                devicePixelRatio: scale, // Tell Chart.js to use our higher scale
                plugins: {
                  legend: {
                    position: 'top',
                    labels: {
                      font: {
                        size: 12, // Reduced from 14 to match UI better
                        family: 'Arial',
                      },
                      padding: 15,
                      color: '#333',
                      boxWidth: 10,
                      usePointStyle: true,
                    },
                  },
                  title: {
                    display: false,
                  },
                  tooltip: {
                    enabled: false,
                  }
                },
                scales: {
                  x: {
                    display: true,
                    grid: {
                      display: false,
                      drawBorder: true,
                    },
                    ticks: {
                      font: {
                        size: 10, // Reduced size to match UI better
                        weight: 'normal',
                      },
                      color: '#333',
                      maxRotation: 45,
                      minRotation: 0,
                    },
                  },
                  y: {
                    display: true,
                    beginAtZero: true,
                    grid: {
                      display: true,
                      color: '#E5E5E5',
                      drawBorder: true,
                    },
                    ticks: {
                      font: {
                        size: 10, // Reduced size to match UI better
                        weight: 'normal',
                      },
                      color: '#333',
                      precision: 0,
                    },
                  },
                },
                layout: {
                  padding: {
                    top: 5,
                    right: 15,
                    bottom: 5,
                    left: 5
                  }
                },
                elements: {
                  line: {
                    tension: 0.3,
                    borderWidth: 2,
                  },
                  point: {
                    radius: 3, // Smaller points
                    hoverRadius: 4,
                    borderWidth: 1.5,
                  },
                  bar: {
                    borderWidth: 1,
                    borderColor: '#fff',
                  }
                },
              }
            });
            
            // Wait for chart rendering to complete
            await new Promise(resolve => setTimeout(resolve, 500));
            
            // Get image from canvas with higher quality setting
            const chartImgData = canvas.toDataURL('image/png', 1.0);
            
            // Clean up
            chart.destroy();
            document.body.removeChild(canvas);
            
            const chartWidth = (pdfWidth - 2 * pageMargin) * 0.7; 
            
            const aspectRatio = canvas.height / canvas.width;
            const chartHeight = chartWidth * aspectRatio;
            
            pdf.addImage(
              chartImgData,
              'PNG',
              pageMargin,
              yPosition,
              chartWidth,
              chartHeight,
              undefined,
              'NONE' 
            );
            
            yPosition += chartHeight + 20;
            
          } catch (error) {
            console.error('Error rendering chart for PDF:', error);
            
            pdf.setTextColor(200, 0, 0);
            pdf.text("Chart could not be included due to an error.", pageMargin, yPosition);
            yPosition += lineHeight + 10;
          }
        }
        
        if (i < messages.length - 1) {
          pdf.setDrawColor(230);
          pdf.line(pageMargin, yPosition, pdfWidth - pageMargin, yPosition);
          yPosition += 10; // Space after divider
        }
      }
      
      const filename = currentChat 
        ? `${currentChat.title.replace(/[^a-zA-Z0-9]/g, '_')}_chat.pdf` 
        : 'chat_export.pdf';
      
      // Save the PDF
      pdf.save(filename);
      
    } catch (error) {
      console.error('Error exporting PDF:', error);
    } finally {
      setExportingPdf(false);
    }
  }, [messages, chats, currentChatId, chartData]);

  // Add this function to handle feedback submission
  const handleFeedbackSubmit = useCallback(async (
    type: "incorrect" | "incomplete" | "irrelevant" | "other" | "",
    comment: string,
    messageId?: number
  ) => {
    if (!currentChatId || messageId === undefined) return;
    
    try {
      // Get the corresponding user message that came before this bot response
      const userMessageIndex = messageId > 0 ? messageId - 1 : null;
      const userMessage = userMessageIndex !== null ? messages[userMessageIndex].text : null;
      const botMessage = messages[messageId].text;
      
      // Create a unique key for this feedback
      const feedbackKey = `${currentChatId}-${messageId}`;
      
      // Store the feedback data
      const feedbackData = {
        type: type || "unspecified",
        comment,
        timestamp: new Date().toISOString(),
        userMessage,
        botMessage,
        messageId
      };
      
      setMessageFeedback(prev => ({
        ...prev,
        [feedbackKey]: feedbackData
      }));
      
      // Here you would typically send this to your backend API
      // Example API call (commented out)
      /*
      await axios.post(`${import.meta.env.VITE_API_BASE_URL}/feedback`, {
        chatId: currentChatId,
        messageId,
        userMessage,
        botMessage,
        feedbackType: type || "unspecified",
        comment,
        timestamp: new Date().toISOString()
      }, {
        headers: { Authorization: localStorage.getItem('token') }
      });
      */
      
      // For now we'll just simulate an API delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Show confirmation toast only if they provided specific feedback
      if (type) {
        toast.toast({
          title: "Feedback Submitted",
          description: "Thank you for helping us improve!"
        });
      }
      
    } catch (error) {
      console.error("Error submitting feedback:", error);
      toast.toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to submit feedback. Please try again."
      });
    }
  }, [currentChatId, messages, toast]);

  // Function to toggle showing only favorite messages
  const toggleFavorites = useCallback(() => {
    setShowFavorites(prev => !prev);
  }, []);

  // Filter messages to only show favorites if needed
  const displayedMessages = showFavorites
    ? messages.filter((_, index) => {
        const messageKey = `${currentChatId}-${index}`;
        return favoriteMessages[messageKey];
      })
    : messages;

  return (
    <div className="flex flex-col h-full w-[86%] bg-white rounded-lg fixed shadow-sm overflow-hidden">
      {/* Top Toolbar with all action buttons */}
      <div className="py-3 px-6 border-b flex items-center justify-between bg-white shadow-sm sticky top-0 z-20">
        <h1 className="text-lg font-semibold">ConvBI Assistant</h1>
        
        <div className="flex items-center gap-2">
          {/* Favorites toggle button */}
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant={showFavorites ? "default" : "outline"}
                  size="sm"
                  className="flex items-center gap-1 rounded-md h-8"
                  onClick={toggleFavorites}
                >
                  <Star className="h-4 w-4" />
                  <span className="hidden sm:inline">
                    {showFavorites ? "All Messages" : "Favorites"}
                  </span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                {showFavorites ? "Show all messages" : "Show favorites only"}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          {/* Export PDF button */}
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-1 rounded-md h-8"
                  onClick={handleExportPDF}
                  disabled={exportingPdf || messages.length === 0}
                >
                  {exportingPdf ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span className="hidden sm:inline">Exporting...</span>
                    </>
                  ) : (
                    <>
                      <FileText className="h-4 w-4" />
                      <span className="hidden sm:inline">Export PDF</span>
                    </>
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent>Export chat as PDF</TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          {/* Feedback button */}
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-1 rounded-md h-8"
                  onClick={() => setFeedbackOpen(true)}
                >
                  <MessageSquare className="h-4 w-4" />
                  <span className="hidden sm:inline">Feedback</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>Share your feedback</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>
      
      {/* Chat Messages Section - adjusted padding to use full width */}
      <div 
        ref={chatContentRef}
        className="flex-1 overflow-y-auto p-6 px-[17%] pb-4 space-y-6"
      >
        {displayedMessages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-6">
            <div className="rounded-full bg-primary/10 p-6">
              <MessageSquarePlus size={36} className="text-primary" />
            </div>
            <h2 className="text-2xl font-semibold">
              {showFavorites ? "No favorite messages yet" : "Start a new conversation"}
            </h2>
            <p className="text-muted-foreground max-w-md">
              {showFavorites 
                ? "Mark messages as favorites by clicking the star icon next to them." 
                : "Get expert guidance powered by AI. Ask any question to begin your conversation."}
            </p>
            {showFavorites && (
              <Button 
                variant="outline" 
                className="mt-4"
                onClick={() => setShowFavorites(false)}
              >
                Show All Messages
              </Button>
            )}
          </div>
        ) : (
          displayedMessages.map((message, index) => {
            // Find the original index of this message in the full messages array
            const originalIndex = showFavorites 
              ? messages.findIndex((m, i) => {
                  const key = `${currentChatId}-${i}`;
                  return favoriteMessages[key] && m.text === message.text;
                })
              : index;
              
            const messageKey = `${currentChatId}-${originalIndex}`;
            const isFavorite = favoriteMessages[messageKey] || false;
            
            return (
              <div
                key={`${originalIndex}-${message.text.substring(0, 20)}`}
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
                        ? "bg-gray-600 text-primary-foreground rounded-tr-none" 
                        : "bg-gray-100 rounded-tl-none"
                    )}
                  >
                    {editingMessageId === originalIndex ? (
                      <div className="space-y-2 w-[40rem]">
                        <textarea
                          value={editText}
                          onChange={handleEditChange}
                          className="w-full p-3 border rounded-md bg-white text-gray-900 min-h-[40px] text-base"
                          style={{ height: 'auto' }}
                          autoFocus
                        />
                        <div className="flex justify-end space-x-3">
                          <Button size="sm" className="text-black rounded-3xl" variant="outline" onClick={handleCancelEdit}>
                            Cancel
                          </Button>
                          <Button size="sm" className="bg-white text-black rounded-3xl hover:bg-white" variant="default" onClick={handleSaveEdit}>
                            Send
                          </Button>
                        </div>
                      </div>
                    ) : (
                      message.sender === "bot" && showDbLoader && dbLoadingMessageId === originalIndex ? (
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
                          ? renderMessageContent(message.text, originalIndex) // Pass message index here
                          : <div className="whitespace-pre-wrap text-base leading-relaxed">{message.text}</div>
                      )
                    )}
                  </Card>
                  
                  {/* Action buttons based on sender type */}
                  {/* For user messages: show edit and favorite buttons */}
                  {message.sender === "user" && !editingMessageId && (
                    <div className="flex justify-end mt-1 px-4 space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-7 w-7 rounded-full bg-gray-50 hover:bg-gray-200" 
                        onClick={() => handleToggleFavorite(originalIndex)}
                      >
                        {isFavorite ? 
                          <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" /> : 
                          <StarOff className="h-4 w-4" />
                        }
                        <span className="sr-only">{isFavorite ? "Unfavorite" : "Favorite"}</span>
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-7 w-7 rounded-full bg-gray-50 hover:bg-gray-200" 
                        onClick={() => handleStartEdit(originalIndex, message.text)}
                      >
                        <Edit size={14} />
                        <span className="sr-only">Edit</span>
                      </Button>
                    </div>
                  )}
                  
                  {/* For bot messages: show copy, regenerate, feedback, and favorite buttons */}
                  {message.sender === "bot" && !editingMessageId && !showDbLoader && (
                    <div className="flex justify-end mt-1 px-4 space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-7 w-7 rounded-full bg-gray-50 hover:bg-gray-200" 
                        onClick={() => handleToggleFavorite(originalIndex)}
                      >
                        {isFavorite ? 
                          <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" /> : 
                          <StarOff className="h-4 w-4" />
                        }
                        <span className="sr-only">{isFavorite ? "Unfavorite" : "Favorite"}</span>
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-7 w-7 rounded-full bg-gray-50 hover:bg-gray-200" 
                        onClick={() => handleCopyText(originalIndex, message.text)}
                      >
                        {copiedMessageId === originalIndex ? (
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
                        onClick={() => handleRegenerateResponse(originalIndex)}
                        disabled={isLoading}
                      >
                        <RefreshCw size={14} className={isLoading ? "animate-spin" : ""} />
                        <span className="sr-only">Regenerate</span>
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-7 w-7 rounded-full bg-gray-50 hover:bg-gray-200" 
                        onClick={() => handleThumbsUp(originalIndex)}
                      >
                        <ThumbsUpIcon size={14} />
                        <span className="sr-only">Thumbs Up</span>
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-7 w-7 rounded-full bg-gray-50 hover:bg-gray-200" 
                        onClick={() => handleThumbsDown(originalIndex)}
                      >
                        <ThumbsDownIcon size={14} />
                        <span className="sr-only">Thumbs Down</span>
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            );
          })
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
      <div className="py-4 px-80 mb-8 border-gray-100 bg-white">
        <div className="flex items-center gap-8 bg-gray-50 rounded-3xl pr-2 border-2 p-2 border-gray-200 shadow-xl">
          <Input
            ref={inputRef}
            placeholder="Type your message..."
            value={input}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            disabled={isLoading}
            className="flex-1 py-5 px-4 text-base border-none focus-visible:ring-0 focus-visible:ring-offset-0 bg-transparent"
          />
          <Button 
            onClick={handleSend} 
            disabled={isLoading || !input.trim()}
            className="rounded-lg mr-4"
            size="sm"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>

      {/* Feedback Dialog */}
      <FeedbackDialog
        open={feedbackOpen}
        onOpenChange={setFeedbackOpen}
        onSubmit={handleFeedbackSubmit}
        messageId={feedbackMessageId !== null ? feedbackMessageId : undefined}
        messageContent={feedbackMessageId !== null ? messages[feedbackMessageId]?.text : undefined}
      />
    </div>
  );
};

export default ChatbotPage;
