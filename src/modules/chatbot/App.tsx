/* eslint-disable @typescript-eslint/ban-ts-comment */
//@ts-nocheck
import React, { useState, useRef, useEffect, useCallback, useContext, useLayoutEffect } from "react";
import { sendChatMessage, ChatbotResponse } from "../../api/chatbot";
import { chatAPI } from "../../api/chat";
import { ChatContext } from "../../contexts/ChatContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
// import { Textarea } from "@/components/ui/textarea";
import { EditingChatTextarea } from "@/components/ui/chat-textarea";
import { 
  Send, 
  Loader2,
  Copy,
  Edit,
  Check,
  RefreshCw,
  CheckCircle,
  MessageSquarePlus,
  ThumbsUpIcon,
  ThumbsDownIcon,
  Share2,
  MessageSquare,
  Star, 
  StarOff,
  FileText,
  Settings,
  Edit3,
  ArrowDownCircle,
  Download,
  Maximize2,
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
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const SUPPORTED_CHART_TYPES = new Set([
  "bar",
  "stackedBar",
  "stackedColumn",
  "stripedBar",
  "line",
  "lineWithValues",
  "area",
  "pie",
  "halfPie",
  "hollowPie",
  "barLine",
  "table",
  "pivotTable"
]);

const normalizeChartType = (chartType?: string | null) => {
  if (!chartType) return "bar";

  const cleanType = chartType
    .toString()
    .trim()
    .toLowerCase()
    .replace(/[\s_-]/g, "");

  switch (cleanType) {
    case "stackedcolumn":
    case "stackedcolumns":
    case "stackedcolumnchart":
    case "stackedcolumnchartwithlabels":
    case "stackedcolumnchartlabels":
      return "stackedColumn";
    case "stackedbar":
    case "stackedbars":
    case "stackedbarchart":
      return "stackedBar";
    case "stripedbar":
    case "stripedcolumn":
    case "stripedchart":
      return "stripedBar";
    case "line":
    case "linechart":
    case "multiline":
    case "trendline":
      return "line";
    case "linewithvalues":
    case "linevalues":
      return "lineWithValues";
    case "area":
    case "areachart":
    case "stackedarea":
      return "area";
    case "pie":
    case "piechart":
      return "pie";
    case "halfpies":
    case "halfpie":
    case "semipie":
    case "semicirclepie":
      return "halfPie";
    case "hollowpie":
    case "donut":
    case "doughnut":
      return "hollowPie";
    case "barline":
    case "combination":
    case "combochart":
      return "barLine";
    default: {
      return SUPPORTED_CHART_TYPES.has(chartType) ? chartType : "bar";
    }
  }
};

const ChatbotPage: React.FC = () => {
  const { 
    chats,
    currentChatId,
    currentMessages,
    isLoading: chatLoading,
    setCurrentChatId,
    createNewChat,
    addMessage,
    updateChatTitle,
    deleteChat,
    refreshCurrentChat,
    loadChats, // Add this
  } = useContext(ChatContext);
  
  const [exportingPdf, setExportingPdf] = useState<boolean>(false);
  const [favoriteMessages, setFavoriteMessages] = useState<Record<string, boolean>>({});
  const [input, setInput] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [editingMessageId, setEditingMessageId] = useState<number | null>(null);
  const [editText, setEditText] = useState<string>("");
  const [copiedMessageId, setCopiedMessageId] = useState<number | null>(null);
  const [showCharts, setShowCharts] = useState<boolean>(true);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showScrollToBottom, setShowScrollToBottom] = useState<boolean>(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const [showDbLoader, setShowDbLoader] = useState<boolean>(false);
  const [dbLoadingMessageId, setDbLoadingMessageId] = useState<number | null>(null);
  const [chartData, setChartData] = useState<Record<number, unknown>>({});
  const [fetchingChartData, setFetchingChartData] = useState<Record<number, boolean>>({});
  const chatContentRef = useRef<HTMLDivElement>(null);
  const chartContainerRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const [feedbackOpen, setFeedbackOpen] = useState<boolean>(false);
  const [showFavorites, setShowFavorites] = useState<boolean>(false);
  const [feedbackMessageId, setFeedbackMessageId] = useState<number | null>(null);
  const [messageFeedback, setMessageFeedback] = useState<Record<string, unknown>>(() => {
    const saved = localStorage.getItem('messageFeedback');
    return saved ? JSON.parse(saved) : {};
  });
  const [maximizedMessageId, setMaximizedMessageId] = useState<number | null>(null);
  const toast = useToast();
  
  const messages = currentMessages;

  // New state variable for favorite conversations
  const [favoriteConversations, setFavoriteConversations] = useState<Record<string, boolean>>({});

  // Add this state for tracking likes
  const [likedMessages, setLikedMessages] = useState<Record<string, boolean>>({});

  // Add state for tracking favorite toggle loading
  const [togglingFavoriteIndex, setTogglingFavoriteIndex] = useState<number | null>(null);

  useEffect(() => {
    localStorage.setItem('favoriteMessages', JSON.stringify(favoriteMessages));
  }, [favoriteMessages]);

  useEffect(() => {
    localStorage.setItem('messageFeedback', JSON.stringify(messageFeedback));
  }, [messageFeedback]);

 useEffect(() => {
  const chatContainer = chatContentRef.current;

  const handleScroll = () => {
    if (chatContainer) {
      const { scrollTop, scrollHeight, clientHeight } = chatContainer;
      if (scrollHeight - scrollTop > clientHeight + 300) {
        setShowScrollToBottom(true);
      } else {
        setShowScrollToBottom(false);
      }
    }
  };

  // Add the event listener only if the container exists
  if (chatContainer) {
    chatContainer.addEventListener('scroll', handleScroll);
  }
  return () => {
    if (chatContainer) {
      chatContainer.removeEventListener('scroll', handleScroll);
    }
  };
}, []);

  useEffect(() => {
    if (inputRef.current && currentChatId) {
      inputRef.current.focus();
    }
  }, [currentChatId]);
  
  useEffect(() => {
    console.log(currentMessages)
    const loadFavorites = () => {
      const favorites: Record<string, boolean> = {};
      currentMessages.forEach(message => {
        if ((message?.userFavorites?.length > 0) ||( message?.botFavorites?.length > 0)) {
          favorites[message.guid] = true;
        }
      });
      setFavoriteMessages(favorites);
    };

    loadFavorites();
  }, [currentMessages]);



 useEffect(() => {
  if (scrollRef.current) {
    scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }
}, [messages]);

  useEffect(() => {
    if (copiedMessageId !== null) {
      const timer = setTimeout(() => {
        setCopiedMessageId(null);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [copiedMessageId]);

  useLayoutEffect(() => {
  if (chatContentRef.current) {
    const scrollableDiv = chatContentRef.current;
    scrollableDiv.scrollTop = scrollableDiv.scrollHeight;
  }
}, [currentMessages]); 
  // Load favorite conversations on mount
  useEffect(() => {
    const loadFavoriteConversations = async () => {
      try {
        const response = await chatAPI.getFavoriteConversations();
        const favMap: Record<string, boolean> = {};
        response.data.forEach(fav => {
          favMap[`${fav.userMessageId}-${fav.botMessageId}`] = true;
        });
        setFavoriteConversations(favMap);
      } catch (error) {
        console.error('Failed to load favorite conversations:', error);
      }
    };

    if (currentChatId) {
      loadFavoriteConversations();
    }
  }, [currentChatId]);

  // Load liked messages when chat changes
  useEffect(() => {
    const loadLikedMessages = async () => {
      try {
        // We'll need to add an API endpoint to get liked messages
        const response = await chatAPI.getLikedMessages(currentChatId);
        const likedMap: Record<string, boolean> = {};
        response.data.forEach(feedback => {
          if (feedback.feedbackType === 'other' && feedback.comment === 'User liked this response') {
            likedMap[feedback.messageId] = true;
          }
        });
        setLikedMessages(likedMap);
      } catch (error) {
        console.error('Failed to load liked messages:', error);
      }
    };

    if (currentChatId) {
      loadLikedMessages();
    }
  }, [currentChatId]);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setInput(e.target.value);
    },
    []
  );

  const handleToggleFavorite = useCallback(async (messageId: string) => {
    try {
      const response = await chatAPI.toggleFavorite(messageId);
      setFavoriteMessages(prev => ({
        ...prev,
        [messageId]: response.data.isFavorite
      }));
    } catch (error) {
      console.error('Failed to toggle favorite:', error);
    }
  }, []);

  // Replace handleToggleFavorite with conversation favorites
  const handleToggleConversationFavorite = useCallback(async (botMessageIndex: number) => {
    // Find the user message that came before this bot message
    const userMessageIndex = botMessageIndex - 1;
    
    if (userMessageIndex < 0 || currentMessages[userMessageIndex].sender !== 'user') {
      console.error('Could not find corresponding user message');
      return;
    }

    const userMessage = currentMessages[userMessageIndex];
    const botMessage = currentMessages[botMessageIndex];

    // Set loading state
    setTogglingFavoriteIndex(botMessageIndex);

    try {
      const response = await chatAPI.toggleConversationFavorite(userMessage.guid, botMessage.guid);
      const conversationKey = `${userMessage.guid}-${botMessage.guid}`;
      
      setFavoriteConversations(prev => ({
        ...prev,
        [conversationKey]: response.data.isFavorite
      }));

      toast.toast({
        title: response.data.isFavorite ? "Added to Favorites" : "Removed from Favorites",
        description: response.data.isFavorite 
          ? "Conversation saved to your favorites" 
          : "Conversation removed from your favorites"
      });
    } catch (error) {
      console.error('Failed to toggle conversation favorite:', error);
      toast.toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update favorites. Please try again."
      });
    } finally {
      // Clear loading state
      setTogglingFavoriteIndex(null);
    }
  }, [currentMessages, toast]);

  // Helper function to check if a conversation is favorited
  const isConversationFavorited = useCallback((botMessageIndex: number) => {
    const userMessageIndex = botMessageIndex - 1;
    
    if (userMessageIndex < 0 || currentMessages[userMessageIndex].sender !== 'user') {
      return false;
    }

    const userMessage = currentMessages[userMessageIndex];
    const botMessage = currentMessages[botMessageIndex];
    const conversationKey = `${userMessage.guid}-${botMessage.guid}`;
    
    return favoriteConversations[conversationKey] || false;
  }, [currentMessages, favoriteConversations]);

  // Helper function to get chart colors
  const getChartColor = useCallback((index: number, alpha: number) => {
    const colors = [
      `rgba(75, 192, 192, ${alpha})`,
      `rgba(255, 99, 132, ${alpha})`,
      `rgba(255, 159, 64, ${alpha})`,
      `rgba(153, 102, 255, ${alpha})`,
      `rgba(25, 25, 112, ${alpha})`, 
    ];
    return colors[index % colors.length];
  }, []);

  // Prepare chart data directly from backend response (new architecture)
  const prepareChartDataFromResponse = useCallback((botResponse: ChatbotResponse, messageId: number) => {
    const data = botResponse.data;
    if (!data || !Array.isArray(data) || data.length === 0) {
      setChartData(prev => ({ ...prev, [messageId]: null }));
      return;
    }

    const showChart = botResponse.showChart !== false;
    const dateFrom = botResponse.dataPeriod?.from_ || null;
    const dateTo = botResponse.dataPeriod?.to_ || null;

    const processedData: any = {
      id: `data-${messageId}-${Date.now()}`,
      rawData: data,
      timestamp: Date.now(),
      datePeriod: dateFrom && dateTo ? { from: dateFrom, to: dateTo } : null,
      showChart: showChart,
    };

    if (showChart) {
      let chartDataForProcessing = data;
      const {
        xAxis,
        yAxis,
        series,
        chartType: rawChartType,
        has_explicit_limit
      } = botResponse;

      let xAxisField = Array.isArray(xAxis) && xAxis.length > 0 ? xAxis[0] : xAxis || null;
      const sampleRow = chartDataForProcessing[0] || {};

      if (!xAxisField) {
        xAxisField =
          Object.keys(sampleRow).find((key) => typeof sampleRow[key] === 'string') ||
          Object.keys(sampleRow)[0] ||
          'category';
      }

      if (xAxisField === 'category') {
        chartDataForProcessing = chartDataForProcessing.map((row, idx) => ({
          ...row,
          category: row.category ?? `Item ${idx + 1}`,
        }));
      }

      let yAxisColumns =
        Array.isArray(yAxis) && yAxis.length > 0
          ? yAxis.filter(Boolean)
          : yAxis
            ? [yAxis]
            : [];

      if (!yAxisColumns.length && sampleRow) {
        yAxisColumns = Object.keys(sampleRow).filter((key) => {
          if (key === xAxisField) return false;
          const value = sampleRow[key];
          return typeof value === 'number' || (!isNaN(parseFloat(value)) && isFinite(parseFloat(value)));
        });
      }

      const seriesColumn = Array.isArray(series) && series.length > 0 ? series[0] : series || null;
      const chartType = normalizeChartType(rawChartType);

      if (has_explicit_limit === false && chartType !== 'line' && xAxisField && yAxisColumns.length > 0) {
        const totals = chartDataForProcessing.reduce((acc, row) => {
          const key = row[xAxisField];
          acc[key] = (acc[key] || 0) + (parseFloat(row[yAxisColumns[0]]) || 0);
          return acc;
        }, {});
        const top25Keys = Object.keys(totals)
          .sort((a, b) => totals[b] - totals[a])
          .slice(0, 25);
        chartDataForProcessing = chartDataForProcessing.filter((row) => top25Keys.includes(row[xAxisField]));
      }

      if (chartType === 'stackedBar' && seriesColumn && xAxisField && yAxisColumns.length > 0) {
        const labels = [...new Set(chartDataForProcessing.map((row) => row[xAxisField]))].sort();
        const seriesValues = [...new Set(chartDataForProcessing.map((row) => row[seriesColumn]))].sort();
        processedData.data = {
          labels,
          datasets: seriesValues.map((seriesName, index) => ({
            label: seriesName,
            data: labels.map((label) => {
              const row = chartDataForProcessing.find(
                (r) => r[xAxisField] === label && r[seriesColumn] === seriesName
              );
              return row ? parseFloat(row[yAxisColumns[0]]) || 0 : 0;
            }),
            backgroundColor: getChartColor(index, 0.8),
            stack: 'stack1',
          })),
        };
      } else if (xAxisField && yAxisColumns.length > 0) {
        processedData.data = {
          labels: chartDataForProcessing.map((row) => {
            const value = row[xAxisField];
            const sampleXValue = String(value);
            if (/^\d{4}-\d{2}-\d{2}/.test(sampleXValue)) {
              try {
                const date = new Date(value);
                const day = String(date.getDate()).padStart(2, '0');
                const month = String(date.getMonth() + 1).padStart(2, '0');
                const year = String(date.getFullYear()).slice(-2);
                return `${day}/${month}/${year}`;
              } catch (e) {
                return value;
              }
            }
            return value;
          }),
          datasets: yAxisColumns.map((col, idx) => ({
            label: col,
            data: chartDataForProcessing.map((row) => parseFloat(row[col]) || 0),
            backgroundColor: getChartColor(idx, 0.7),
            borderColor: getChartColor(idx, 1),
            borderWidth: 1,
          })),
        };
      }

      processedData.type = chartType || 'bar';
      processedData.xAxisColumn = xAxisField;
      processedData.yAxisColumns = yAxisColumns;

      const sampleXValue =
        xAxisField && chartDataForProcessing[0] ? String(chartDataForProcessing[0][xAxisField]) : '';
      processedData.isDateAxis = /^\d{4}-\d{2}-\d{2}/.test(sampleXValue);
    }

    setChartData(prev => ({ 
      ...prev, 
      [messageId]: processedData
    }));
  }, [getChartColor]);

const handleSend = useCallback(async () => {
    if (input.trim() === "" || isLoading || !currentChatId) return;
    
    const currentInputValue = input;
    setInput("");
    setIsLoading(true);

    try {
      // **NEW**: Clear any stale chart data before adding new messages
      const currentMessageCount = currentMessages.length;
      setChartData(prev => {
        const newData = { ...prev };
        // Clear any chart data that might interfere with new responses
        Object.keys(newData).forEach(key => {
          const messageIndex = parseInt(key);
          if (messageIndex >= currentMessageCount) {
            delete newData[messageIndex];
          }
        });
        return newData;
      });
      
      setFetchingChartData(prev => {
        const newData = { ...prev };
        Object.keys(newData).forEach(key => {
          const messageIndex = parseInt(key);
          if (messageIndex >= currentMessageCount) {
            delete newData[messageIndex];
          }
        });
        return newData;
      });

      // Add user message to database
      await addMessage(currentChatId, {
        sender: "user",
        content: currentInputValue
      });

      // Get bot response - now includes data directly from backend
      const botResponse: ChatbotResponse = await sendChatMessage(
        currentInputValue, 
        currentChatId, 
        currentMessages
      );

      // Check for error in response
      if (botResponse.error) {
        await addMessage(currentChatId, {
          sender: "bot",
          content: botResponse.error,
          metadata: {
            hasData: false,
            isError: true
          }
        });
        return;
      }

      // Show database loader briefly for visual feedback
      if (botResponse.data && botResponse.data.length > 0) {
        setShowDbLoader(true);
        await new Promise(resolve => setTimeout(resolve, 800));
        setShowDbLoader(false);
      }

      // Compose final bot message text (no SQL display since it's handled by backend now)
      let botText = botResponse.chatMessage;
      
      // If data is empty, show a helpful message
      if (!botResponse.data || botResponse.data.length === 0) {
        botText = botResponse.chatMessage || "No data found for your query. Please try a different question or check if the data exists.";
      } else if (botResponse.showChart && botResponse.chartType && botResponse.dataPeriod) {
        botText += `\n\n[Chart Type: ${botResponse.chartType}] [Period: ${botResponse.dataPeriod.from_} to ${botResponse.dataPeriod.to_}]`;
      }

      // Add bot message to database with proper metadata including the data
      const newBotMessage = await addMessage(currentChatId, {
        sender: "bot",
        content: botText,
        metadata: {
          hasData: botResponse.data && botResponse.data.length > 0,
          chartType: botResponse.chartType,
          dataPeriod: botResponse.dataPeriod,
          showChart: botResponse.showChart,
          relevantColumns: botResponse.relevantColumns || [],
          xAxis: botResponse.xAxis,
          yAxis: botResponse.yAxis,
          series: botResponse.series,
          has_explicit_limit: botResponse.has_explicit_limit,
          // Store the data in metadata for persistence
          responseData: botResponse.data
        }
      });

      // Immediately prepare chart data for the new message
      // The message index will be currentMessageCount + 1 (after user message)
      const newBotMessageIndex = currentMessageCount + 1;
      if (botResponse.data && botResponse.data.length > 0) {
        prepareChartDataFromResponse(botResponse, newBotMessageIndex);
      }

    } catch (error) {
      console.error("Error sending message:", error);
      await addMessage(currentChatId, {
        sender: "bot",
        content: "Sorry, I encountered an error. Please try again."
      });
    } finally {
      setIsLoading(false);
    }
  }, [input, currentChatId, currentMessages, addMessage, isLoading, prepareChartDataFromResponse]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }, [handleSend]);

  // Add this helper function to convert table data to CSV format
  const convertTableToCSV = (data: unknown[]): string => {
    if (!data || data.length === 0) return '';
    
    const headers = Object.keys(data[0]);
    const csvHeaders = headers.join(',');
    
    const csvRows = data.map(row => 
      headers.map(header => {
        const value = row[header];
        // Handle values that might contain commas or quotes
        if (typeof value === 'string' && (value.includes(',') || value.includes('"') || value.includes('\n'))) {
          return `"${value.replace(/"/g, '""')}"`;
        }
        return value;
      }).join(',')
    );
    
    return [csvHeaders, ...csvRows].join('\n');
  };

  // Add this helper function to convert table data to tab-separated format (better for Excel)
  const convertTableToTSV = (data: unknown[]): string => {
    if (!data || data.length === 0) return '';
    
    const headers = Object.keys(data[0]);
    const tsvHeaders = headers.join('\t');
    
    const tsvRows = data.map(row => 
      headers.map(header => String(row[header] || '')).join('\t')
    );
    
    return [tsvHeaders, ...tsvRows].join('\n');
  };

  // Update the handleCopyText function
  const handleCopyText = useCallback((index: number, text: string) => {
    // Check if this message has chart data (table data)
    if (chartData[index] && chartData[index] !== null && chartData[index].rawData) {
      // If table data exists, copy the table data instead of the message text
      const tableData = chartData[index].rawData;
      const tsvData = convertTableToTSV(tableData);
      
      navigator.clipboard.writeText(tsvData).then(() => {
        setCopiedMessageId(index);
        toast.toast({
          title: "Table Data Copied",
          description: `Copied ${tableData.length} rows of data to clipboard. Paste in Excel or any spreadsheet application.`
        });
      }).catch(() => {
        // Fallback to original text if table copy fails
        navigator.clipboard.writeText(text);
        setCopiedMessageId(index);
      });
    } else {
      // Original functionality for text messages
      navigator.clipboard.writeText(text);
      setCopiedMessageId(index);
    }
  }, [chartData, toast]);

  const handleStartEdit = useCallback((index: number, text: string) => {
    setEditText(text);
    
    setEditingMessageId(index);
  }, []);

  const handleCancelEdit = useCallback(() => {
    setEditingMessageId(null);
    setEditText("");
  }, []);

  const handleSaveEdit = useCallback(async () => {
    if (editingMessageId !== null && currentChatId && editText.trim()) {
      const originalMessageIndex = editingMessageId;
      const userMessage = messages[originalMessageIndex];
      
      // Check if there's a bot response after this user message
      const botMessageIndex = originalMessageIndex + 1;
      const hasBotResponse = botMessageIndex < messages.length && 
                            messages[botMessageIndex].sender === 'bot';
      
      const previousMessages = messages.slice(0, originalMessageIndex).map(msg => ({
        sender: msg.sender,
        text: msg.content 
      }));
      
      setEditingMessageId(null);
      setEditText("");
      setIsLoading(true);
      
      try {
        // **CLEAR CHART DATA FOR THE BOT MESSAGE THAT WILL BE UPDATED**
        if (hasBotResponse) {
          setChartData(prev => {
            const newData = { ...prev };
            delete newData[botMessageIndex];
            return newData;
          });
          setFetchingChartData(prev => {
            const newData = { ...prev };
            delete newData[botMessageIndex];
            return newData;
          });
        }
        
        // Update the existing user message instead of creating a new one
        await chatAPI.updateMessage(userMessage.guid, {
          content: editText
        });

        // Get new bot response for the edited message
        const botResponse: ChatbotResponse = await sendChatMessage(
          editText, 
          currentChatId, 
          previousMessages
        );

        // Check for error in response
        if (botResponse.error) {
          if (hasBotResponse) {
            const botMessageToUpdate = messages[botMessageIndex];
            await chatAPI.updateMessage(botMessageToUpdate.guid, {
              content: botResponse.error,
              metadata: {
                hasData: false,
                isError: true
              }
            });
          } else {
            await addMessage(currentChatId, {
              sender: "bot",
              content: botResponse.error,
              metadata: {
                hasData: false,
                isError: true
              }
            });
          }
          await refreshCurrentChat();
          return;
        }
        
        // Show database loader briefly for visual feedback
        if (botResponse.data && botResponse.data.length > 0) {
          setShowDbLoader(true);
          await new Promise(resolve => setTimeout(resolve, 800));
          setShowDbLoader(false);
        }

        // Compose final bot message text (no SQL display since it's handled by backend now)
        let botText = botResponse.chatMessage;
        
        // If data is empty, show a helpful message
        if (!botResponse.data || botResponse.data.length === 0) {
          botText = botResponse.chatMessage || "No data found for your query. Please try a different question or check if the data exists.";
        } else if (botResponse.showChart && botResponse.chartType && botResponse.dataPeriod) {
          botText += `\n\n[Chart Type: ${botResponse.chartType}] [Period: ${botResponse.dataPeriod.from_} to ${botResponse.dataPeriod.to_}]`;
        }

        if (hasBotResponse) {
          // Update existing bot message
          const botMessageToUpdate = messages[botMessageIndex];
          await chatAPI.updateMessage(botMessageToUpdate.guid, {
            content: botText,
            metadata: {
              hasData: botResponse.data && botResponse.data.length > 0,
              chartType: botResponse.chartType,
              datePeriod: botResponse.dataPeriod,
              showChart: botResponse.showChart,
              relevantColumns: botResponse.relevantColumns || [],
              xAxis: botResponse.xAxis,
              yAxis: botResponse.yAxis,
              series: botResponse.series,
              has_explicit_limit: botResponse.has_explicit_limit,
              responseData: botResponse.data
            }
          });
          
          // Prepare chart data for the updated message
          if (botResponse.data && botResponse.data.length > 0) {
            prepareChartDataFromResponse(botResponse, botMessageIndex);
          }
        } else {
          // Create new bot response if none exists
          await addMessage(currentChatId, {
            sender: "bot",
            content: botText,
            metadata: {
              hasData: botResponse.data && botResponse.data.length > 0,
              chartType: botResponse.chartType,
              datePeriod: botResponse.dataPeriod,
              showChart: botResponse.showChart,
              relevantColumns: botResponse.relevantColumns || [],
              xAxis: botResponse.xAxis,
              yAxis: botResponse.yAxis,
              series: botResponse.series,
              has_explicit_limit: botResponse.has_explicit_limit,
              responseData: botResponse.data
            }
          });
          
          // Prepare chart data for new message
          if (botResponse.data && botResponse.data.length > 0) {
            prepareChartDataFromResponse(botResponse, botMessageIndex);
          }
        }

        // Refresh the current chat to get the updated messages
        await refreshCurrentChat();
        
      } catch (error) {
        console.error("Error updating message:", error);
        
        // If update fails, show error message
        toast.toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to update message. Please try again."
        });
      } finally {
        setIsLoading(false);
      }
    }
  }, [editingMessageId, editText, currentChatId, messages, addMessage, refreshCurrentChat, isLoading, toast, prepareChartDataFromResponse]);

  const [regeneratingMessageIndex, setRegeneratingMessageIndex] = useState<number | null>(null);

  // Update the handleRegenerateResponse function to track which message is being regenerated
  const handleRegenerateResponse = useCallback(async (index: number) => {
    if (!currentChatId || isLoading) return;
    
    if (index > 0 && messages[index-1].sender === "user") {
      const userMessage = messages[index-1].content; 
      const botMessageToReplace = messages[index]; // Get the bot message to replace

      const previousMessages = messages.slice(0, index);

      // Set loading state for this specific message
      setRegeneratingMessageIndex(index);
      setIsLoading(true);
      
      try {
        // **CLEAR CHART DATA FOR THIS MESSAGE**
        setChartData(prev => {
          const newData = { ...prev };
          delete newData[index];
          return newData;
        });
        setFetchingChartData(prev => {
          const newData = { ...prev };
          delete newData[index];
          return newData;
        });
        
        // Get new bot response
        const botResponse: ChatbotResponse = await sendChatMessage(
          userMessage, 
          currentChatId, 
          previousMessages
        );

        // Check for error in response
        if (botResponse.error) {
          await chatAPI.updateMessage(botMessageToReplace.guid, {
            content: botResponse.error,
            metadata: {
              hasData: false,
              isError: true
            }
          });
          await refreshCurrentChat();
          return;
        }

        // Show database loader briefly for visual feedback
        if (botResponse.data && botResponse.data.length > 0) {
          setShowDbLoader(true);
          await new Promise(resolve => setTimeout(resolve, 800));
          setShowDbLoader(false);
        }

        // Compose final bot message text (no SQL display since it's handled by backend now)
        let botText = botResponse.chatMessage;
        
        // If data is empty, show a helpful message
        if (!botResponse.data || botResponse.data.length === 0) {
          botText = botResponse.chatMessage || "No data found for your query. Please try a different question or check if the data exists.";
        } else if (botResponse.showChart && botResponse.chartType && botResponse.dataPeriod) {
          botText += `\n\n[Chart Type: ${botResponse.chartType}] [Period: ${botResponse.dataPeriod.from_} to ${botResponse.dataPeriod.to_}]`;
        }

        // Update the existing bot message
        await chatAPI.updateMessage(botMessageToReplace.guid, {
          content: botText,
          metadata: {
            hasData: botResponse.data && botResponse.data.length > 0,
            chartType: botResponse.chartType,
            datePeriod: botResponse.dataPeriod,
            showChart: botResponse.showChart,
            relevantColumns: botResponse.relevantColumns || [],
            xAxis: botResponse.xAxis,
            yAxis: botResponse.yAxis,
            series: botResponse.series,
            has_explicit_limit: botResponse.has_explicit_limit,
            responseData: botResponse.data
          }
        });
        
        // Prepare chart data for the regenerated message
        if (botResponse.data && botResponse.data.length > 0) {
          prepareChartDataFromResponse(botResponse, index);
        }
        
        // Refresh the current chat to get the updated message
        await refreshCurrentChat();
        
      } catch (error) {
        console.error("Error regenerating response:", error);
        
        // If update fails, try to update with error message
        try {
          await chatAPI.updateMessage(botMessageToReplace.guid, {
            content: "Sorry, I encountered an error while regenerating the response."
          });
          await refreshCurrentChat();
        } catch (updateError) {
          console.error("Failed to update message with error:", updateError);
        }
      } finally {
        setRegeneratingMessageIndex(null);
        setIsLoading(false);
      }
    }
  }, [currentChatId, messages, refreshCurrentChat, isLoading, prepareChartDataFromResponse]);

  const handleThumbsUp = useCallback(async (messageId: string) => {
    try {
      const message = currentMessages.find(m => m.guid === messageId);
      if (!message) return;

      const messageIndex = currentMessages.findIndex(m => m.guid === messageId);
      const userMessage = messageIndex > 0 ? currentMessages[messageIndex - 1] : null;

      // Check if already liked
      if (likedMessages[messageId]) {
        toast.toast({
          title: "Already Liked",
          description: "You have already liked this response."
        });
        return;
      }

      await chatAPI.createChatFeedback({
        messageId,
        feedbackType: "other", 
        comment: "User liked this response",
        userMessage: userMessage?.content,
        botMessage: message.content
      });

      // Update the liked messages state
      setLikedMessages(prev => ({
        ...prev,
        [messageId]: true
      }));

      toast.toast({
        title: "Thank you!",
        description: "Your positive feedback has been recorded."
      });
    } catch (error) {
      toast.toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to submit feedback. Please try again."
      });
    }
  }, [currentMessages, likedMessages, toast]);

const executeQueryAndPrepareChart = useCallback(async (sql: string, messageId: number) => {
    if (!sql) return;

    const requestId = `${messageId}-${Date.now()}`;
    if (fetchingChartData[messageId]) {
        return;
    }

    const message = messages[messageId];
    if (!message) {
        return;
    }

    // This part remains the same as your trusted code
    let extractedChartType = null;
    let dateFrom = null;
    let dateTo = null;
    let showChart = true;
    if (message?.metadata) {
        showChart = message.metadata.showChart !== false;
        extractedChartType = message.metadata.chartType || null;
        if (message.metadata.datePeriod) {
            dateFrom = message.metadata.datePeriod.from_ || null;
            dateTo = message.metadata.datePeriod.to_ || null;
        }
    }
    

    setFetchingChartData(prev => ({ ...prev, [messageId]: true }));
    
    try {
        const apiUrl = `${import.meta.env.VITE_API_BASE_URL}/queryDB/execute-raw-sql`;
        const validToken = localStorage.getItem('token');
        const response = await axios.post(apiUrl, { sql }, { 
            headers: { Authorization: validToken, 'Content-Type': 'application/json' } 
        });

        const currentMessage = messages[messageId];
        if (!currentMessage || currentMessage.guid !== message.guid) {

            return;
        }

        const data = response.data?.data;
        if (!data || !Array.isArray(data) || data.length === 0) {
            setChartData(prev => ({ ...prev, [messageId]: null }));
            return;
        }
        const processedData = {
            id: `data-${messageId}-${Date.now()}`,
            rawData: data,
            sql: sql,
            timestamp: Date.now(),
            datePeriod: dateFrom && dateTo ? { from: dateFrom, to: dateTo } : null,
            showChart: showChart,
            requestId: requestId
        };

        if (showChart) {
            const metadata = message?.metadata || {};

            let chartDataForProcessing = data;
            const {
                xAxis,
                yAxis,
                series,
                chartType: rawChartType,
                has_explicit_limit
            } = metadata;

            let xAxisField = Array.isArray(xAxis) && xAxis.length > 0 ? xAxis[0] : xAxis || null;
            const sampleRow = chartDataForProcessing[0] || {};

            if (!xAxisField) {
                xAxisField =
                    Object.keys(sampleRow).find((key) => typeof sampleRow[key] === 'string') ||
                    Object.keys(sampleRow)[0] ||
                    'category';
            }

            if (xAxisField === 'category') {
                chartDataForProcessing = chartDataForProcessing.map((row, idx) => ({
                    ...row,
                    category: row.category ?? `Item ${idx + 1}`,
                }));
            }

            let yAxisColumns =
                Array.isArray(yAxis) && yAxis.length > 0
                    ? yAxis.filter(Boolean)
                    : yAxis
                        ? [yAxis]
                        : [];

            if (!yAxisColumns.length && sampleRow) {
                yAxisColumns = Object.keys(sampleRow).filter((key) => {
                    if (key === xAxisField) return false;
                    const value = sampleRow[key];
                    return typeof value === 'number' || (!isNaN(parseFloat(value)) && isFinite(parseFloat(value)));
                });
            }

            const seriesColumn = Array.isArray(series) && series.length > 0 ? series[0] : series || null;
            const chartType = normalizeChartType(rawChartType);

            if (has_explicit_limit === false && chartType !== 'line' && xAxisField && yAxisColumns.length > 0) {
                const totals = chartDataForProcessing.reduce((acc, row) => {
                    const key = row[xAxisField];
                    acc[key] = (acc[key] || 0) + (parseFloat(row[yAxisColumns[0]]) || 0);
                    return acc;
                }, {});
                const top25Keys = Object.keys(totals)
                    .sort((a, b) => totals[b] - totals[a])
                    .slice(0, 25);
                chartDataForProcessing = chartDataForProcessing.filter((row) => top25Keys.includes(row[xAxisField]));
            }

            if (chartType === 'stackedBar' && seriesColumn && xAxisField && yAxisColumns.length > 0) {
                const labels = [...new Set(chartDataForProcessing.map((row) => row[xAxisField]))].sort();
                const seriesValues = [...new Set(chartDataForProcessing.map((row) => row[seriesColumn]))].sort();
                processedData.data = {
                    labels,
                    datasets: seriesValues.map((seriesName, index) => ({
                        label: seriesName,
                        data: labels.map((label) => {
                            const row = chartDataForProcessing.find(
                                (r) => r[xAxisField] === label && r[seriesColumn] === seriesName
                            );
                            return row ? parseFloat(row[yAxisColumns[0]]) || 0 : 0;
                        }),
                        backgroundColor: getChartColor(index, 0.8),
                        stack: 'stack1',
                    })),
                };
            } else if (xAxisField && yAxisColumns.length > 0) {
                processedData.data = {
                    labels: chartDataForProcessing.map((row) => {
                        const value = row[xAxisField];
                        const sampleXValue = String(value);
                        if (/^\d{4}-\d{2}-\d{2}/.test(sampleXValue)) {
                            try {
                                const date = new Date(value);
                                const day = String(date.getDate()).padStart(2, '0');
                                const month = String(date.getMonth() + 1).padStart(2, '0');
                                const year = String(date.getFullYear()).slice(-2);
                                return `${day}/${month}/${year}`;
                            } catch (e) {
                                return value;
                            }
                        }
                        return value;
                    }),
                    datasets: yAxisColumns.map((col, idx) => ({
                        label: col,
                        data: chartDataForProcessing.map((row) => parseFloat(row[col]) || 0),
                        backgroundColor: getChartColor(idx, 0.7),
                        borderColor: getChartColor(idx, 1),
                        borderWidth: 1,
                    })),
                };
            }

            processedData.type = chartType || 'bar';
            processedData.xAxisColumn = xAxisField;
            processedData.yAxisColumns = yAxisColumns;

            const sampleXValue =
                xAxisField && chartDataForProcessing[0] ? String(chartDataForProcessing[0][xAxisField]) : '';
            processedData.isDateAxis = /^\d{4}-\d{2}-\d{2}/.test(sampleXValue);

          
        }
         // Final check before setting data
        const finalMessage = messages[messageId];
        if (!finalMessage || finalMessage.guid !== message.guid) {
            return;
        }
      
         setChartData(prev => ({ 
        ...prev, 
        [messageId]: processedData
      }));
      
    } catch (error) {
      setChartData(prev => ({ ...prev, [messageId]: null }));
    } finally {
      setFetchingChartData(prev => ({ ...prev, [messageId]: false }));
    }
}, [messages, fetchingChartData, getChartColor]);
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

  // Create a mapping between message IDs and SQL queries
  const [messageQueries, setMessageQueries] = useState<Record<number, string>>({});

  useEffect(() => {
    if (messages.length === 0) return;
    
    // Use message GUID for more reliable tracking
    const processedThisCycle = new Set<string>();
    
    messages.forEach((message, index) => {
      // Only process if:
      // 1. It's a bot message
      // 2. We haven't already processed it in this cycle
      // 3. We don't have chart data for it yet
      // 4. We're not currently fetching data for it
      if (message.sender === "bot" && 
          !processedThisCycle.has(message.guid) && 
          chartData[index] === undefined && 
          !fetchingChartData[index]) {
        
        // NEW ARCHITECTURE: Check if message has responseData in metadata
        if (message.metadata?.responseData && Array.isArray(message.metadata.responseData)) {
          processedThisCycle.add(message.guid);
          // Reconstruct the ChatbotResponse from metadata
          const botResponse = {
            data: message.metadata.responseData,
            chatMessage: message.content,
            toFormat: message.metadata.toFormat ?? false,
            showChart: message.metadata.showChart ?? false,
            dataPeriod: message.metadata.datePeriod || null,
            chartType: message.metadata.chartType || null,
            relevantColumns: message.metadata.relevantColumns || [],
            xAxis: message.metadata.xAxis || null,
            yAxis: message.metadata.yAxis || null,
            series: message.metadata.series || null,
            interval: message.metadata.interval || null,
            has_explicit_limit: message.metadata.has_explicit_limit ?? false,
          };
          prepareChartDataFromResponse(botResponse, index);
          return;
        }
        
        // OLD ARCHITECTURE: Check for SQL in message content (for backward compatibility)
        const sqlMatch = message.content?.match(/```sql\n([\s\S]*?)\n```/); 
        const sqlQuery = sqlMatch ? sqlMatch[1].trim() : null;
        
        if (sqlQuery) {
          processedThisCycle.add(message.guid);
          executeQueryAndPrepareChart(sqlQuery, index);
        }
      }
    });
  }, [messages, chartData, fetchingChartData, executeQueryAndPrepareChart, prepareChartDataFromResponse]);

  const renderMessageContent = (text: string, messageId: number) => {

    if (!text) {
      return <div className="text-red-500">Something went wrong. Please try again!</div>;
    }

    if (!showCharts) {
      return <div className="whitespace-pre-wrap text-base leading-relaxed">{text}</div>;
    }

    // Extract SQL query (for backward compatibility with old messages)
    const sqlMatch = text.match(/```sql\n([\s\S]*?)\n```/);
    const sqlQuery = sqlMatch ? sqlMatch[1] : null; 

    // Check if message has data (new architecture) or SQL (old architecture)
    const message = messages[messageId];
    const hasData = message?.metadata?.hasData || message?.metadata?.responseData?.length > 0;
    
    // Show "Data not available" if we expected data but got none
    if ((sqlQuery || hasData) && chartData[messageId] === null && !fetchingChartData[messageId]) {
      return <div className="text-gray-700">The Data is not available</div>;
    }
    
    // Extract showChart info from the message metadata
    const shouldShowChart = message?.metadata?.showChart !== false; // Default to true if not specified

    // --- START OF CORRECTED LOGIC ---
    const result = chartData[messageId];
    const resultData = result?.rawData;
    let processedText = text; // We create a single variable to modify
    // This block fills in the {month} and {total_revenue} placeholders
    if (resultData && resultData.length > 0 && text.includes('{')) {
      const firstRow = resultData[0];
      processedText = text.replace(/\{([^}]+)\}/g, (match, placeholder) => {
        const [key, format] = placeholder.split(':');
        const lowerKey = key.toLowerCase().trim();

        
        if (Object.prototype.hasOwnProperty.call(firstRow, lowerKey)) {
          let value = firstRow[lowerKey];
          
          if (typeof value === 'string' && !isNaN(parseFloat(value)) && isFinite(value)) {
        
             value = parseFloat(value);
             }
          
          if (typeof value === 'number' && format) {
            const formatMatch = format.match(/\.(\d+)f/);
            if (formatMatch && formatMatch[1]) {
              const decimalPlaces = parseInt(formatMatch[1], 10);
              
              return value.toLocaleString('en-US', {
                minimumFractionDigits: decimalPlaces,
                maximumFractionDigits: decimalPlaces,
              });
            }
          }

          if (typeof value === 'number') {
           if (Number.isInteger(value)) {
   
           return value.toLocaleString('en-US', { maximumFractionDigits: 0 });
          } else {
    
           return value.toLocaleString('en-US', {
             minimumFractionDigits: 2,
             maximumFractionDigits: 2
            });
          }
         }
          if (lowerKey === 'month' && typeof value === 'string' && /^\d{4}-\d{2}$/.test(value)) {
            return new Date(`${value}-02`).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
          }
          if (lowerKey === 'total_revenue' && typeof value === 'number') {
            return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
          }
          return value;
        }
        return match;
      });
    }

    // Now, we continue cleaning the same 'processedText' variable

    if (sqlQuery) {
      const sqlBlockRegex = /\[Executing Database Call\]\n```sql\n[\s\S]*?\n```/;
      processedText = processedText.replace(sqlBlockRegex, '');
    }
    const chartInfoRegex = /\[Chart Type:.*?\]/g;
    processedText = processedText.replace(chartInfoRegex, '');
    const periodInfoRegex = /\[Period:.*?\]/g;
    processedText = processedText.replace(periodInfoRegex, '');
    const isSingleValueResult = resultData && resultData.length === 1;
    processedText = processedText.trim();
    
    // Auto-extract and display single numeric values from result data
    if (isSingleValueResult && resultData && resultData.length === 1) {
      const firstRow = resultData[0];
      
      // Check if all values in the result are null
      const allValues = Object.values(firstRow);
      const allNull = allValues.every(value => value === null || value === undefined);
      
      // If all values are null, show "The Data is not available"
      if (allNull) {
        return <div className="text-gray-700">The Data is not available</div>;
      }
      
      const importantFieldPattern = /(amount|total|sum|count|balance|revenue|inflow|outflow|cash|position|value|net|profit|loss|expense|income)/i;
      const importantNamePattern = /(name|person|customer|vendor|product|item|category|type|description|title|label|state|region|city|country|location|area|zone|district)/i;
      const fieldsToDisplay = Object.entries(firstRow).filter(([key, value]) => {
        if (value === null || value === undefined) {
          return importantFieldPattern.test(key) || importantNamePattern.test(key);
        }
        if (typeof value === 'number') return true;
        if (typeof value === 'string') {
          const trimmedValue = value.trim();
          if (trimmedValue === '') return false;
          // Include if it's a numeric string OR if it's an important name/identifier field
          if (!isNaN(Number(trimmedValue)) && isFinite(Number(trimmedValue))) {
            return true;
          }
          // Include important name/identifier fields even if they're not numeric
          if (importantNamePattern.test(key)) {
            return true;
          }
        }
        return false;
      });

      const formatInlineValue = (value: unknown): string => {
        if (value === null || value === undefined) {
          return 'Not available';
        }
        if (typeof value === 'number') {
          return Number.isInteger(value)
            ? value.toLocaleString('en-US', { maximumFractionDigits: 0 })
            : value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        }
        if (typeof value === 'string') {
          const trimmedValue = value.trim();
          if (trimmedValue === '') {
            return 'Not available';
          }
          const numericValue = Number(trimmedValue);
          if (!isNaN(numericValue) && isFinite(numericValue)) {
            return Number.isInteger(numericValue)
              ? numericValue.toLocaleString('en-US', { maximumFractionDigits: 0 })
              : numericValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
          }
          // Return the string value as-is for non-numeric strings (like names)
          return trimmedValue;
        }
        return String(value);
      };

      if (fieldsToDisplay.length > 0) {
        fieldsToDisplay.forEach(([key, value]) => {
          const fieldName = key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
          const rawValue =
            value === null || value === undefined ? '' : value.toString().toLowerCase();
          const normalizedText = processedText.toLowerCase();
          const alreadyMentioned =
            normalizedText.includes(fieldName.toLowerCase()) &&
            (rawValue ? normalizedText.includes(rawValue) : false);

          if (value === 0 ||!alreadyMentioned) {
            const formattedValue = formatInlineValue(value);
            processedText += `\n\n${fieldName}: ${formattedValue}`;
          }
        });
      }
    }
    
    // If it's a single value, we render the text and STOP.
   if (isSingleValueResult && !shouldShowChart) {
    return (
    <div className="whitespace-pre-wrap text-base leading-relaxed">
      {processedText}
    </div>
  );
 }
    return (
      <>
        <div className="whitespace-pre-wrap text-base leading-relaxed">{processedText}</div>
        
        {/* Loading spinner while fetching data */}
        {fetchingChartData[messageId] && (
          <div className="mt-3 p-4 bg-gray-50 border border-gray-200 rounded-md flex items-center justify-center">
            <Loader2 className="h-5 w-5 animate-spin mr-2" />
            <span>
              {shouldShowChart ? "Generating chart from database query..." : "Fetching data from database..."}
            </span>
          </div>
        )}
        
        {/* Show "No data" message when query returned no data */}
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
        
        {/* Render chart or table based on showChart flag */}
        {chartData[messageId] && chartData[messageId] !== null && (
          <div className="mt-3 border border-gray-200 rounded-md overflow-hidden">
            {shouldShowChart && chartData[messageId].showChart ? (
              // Render chart when showChart is true
              <div className="relative">
                <div className="absolute top-0 right-0 z-10">
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="secondary"
                          size="icon"
                          className="h-8 w-8 bg-white/90 hover:bg-white shadow-sm"
                          onClick={() => setMaximizedMessageId(messageId)}
                        >
                          <Maximize2 className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Maximize chart</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
                <div 
                  className="relative pdf-chart" 
                  style={{ height: '450px' }}
                  ref={(el) => {
                    if (el) {
                      chartContainerRefs.current.set(messageId, el);
                    }
                  }}
                >
                  <ElementRenderer 
                    key={chartData[messageId].id}
                    element={{
                      id: chartData[messageId].id,
                      type: chartData[messageId].type,
                      chartData: chartData[messageId].data,
                      axisInfo: {
                         xAxisColumn: chartData[messageId].xAxisColumn,
                         yAxisColumns: chartData[messageId].yAxisColumns,
                         isDateAxis: chartData[messageId].isDateAxis,
                      },
                      size: { width: '100%', height: '100%' },
                      isChatbotChart: true
                    }} 
                    onUpdate={() => {}}
                    onDownloadChart={() => handleDownloadChart(messageId)} // Pass the download function
                    
                  />
                </div>
              </div>
            ) : (
              // Render table when showChart is false
              <div className="bg-white">
                <div className="p-3 bg-gray-50 border-b flex justify-between items-center">
                  <h4 className="text-sm font-medium text-gray-700">
                    {chartData[messageId].rawData?.length > 5 
                      ? `Here's your requested Data (First 5 rows)` 
                      : `Here's your requested Data`
                    }
                  </h4>
                  <div className="flex gap-2">
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => setMaximizedMessageId(messageId)}
                          >
                            <Maximize2 className="h-4 w-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Maximize table</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                    <Button variant="outline" size="sm" onClick={() => {
                      const fullData = convertTableToTSV(chartData[messageId].rawData);
                      navigator.clipboard.writeText(fullData).then(() => {
                        setCopiedMessageId(messageId); 
                        toast.toast({
                          title: "Full Dataset Copied",
                          description: `Copied ${chartData[messageId].rawData.length} rows to clipboard.`
                        });
                        setTimeout(() => {
                           setCopiedMessageId(null);
                          }, 2000);});
                        }}
                        className="text-xs">
                          {copiedMessageId === messageId ? (
                            <>✓ Copied</>) : (
                            <><Copy className="h-3 w-3 mr-1" />
                            Copy All Data</>
                          )}
                      </Button>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        {chartData[messageId].rawData?.length > 0 && 
                          Object.keys(chartData[messageId].rawData[0]).map((column) => (
                            <th
                              key={column}
                              className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                            >
                              {column}
                            </th>
                          ))
                        }
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {chartData[messageId].rawData?.slice(0, 5).map((row, index) => (
                        <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                          {Object.entries(row).map(([key, value]) => (
                            <td
                              key={key}
                              className="px-4 py-2 text-sm text-gray-900 whitespace-nowrap"
                            > 
                              {/* If the column is 'MONTH', format the date. Otherwise, use the normal formatter. */}
                              {key.toUpperCase() === 'MONTH' && typeof value === 'string' && /^\d{4}-\d{2}$/.test(value)
                                ? new Date(`${value}-02`).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
                                : formatTableValue(value)}
                            </td>
                          ))}
                        </tr>
                      )) || []}
                    </tbody>
                  </table>
                </div>
                {chartData[messageId].rawData?.length > 5 && (
                  <div className="p-3 bg-gray-50 border-t text-center">
                    <span className="text-sm text-gray-500">
                      Showing 5 of {chartData[messageId].rawData.length} total rows
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </>
    );
  };

  // Helper function to format table values
  const formatTableValue = (value: unknown): string => {
    if (value === null || value === undefined) {
      return '';
    }
    
    if (typeof value === 'number') {
  if (Number.isInteger(value)) {
    // For whole numbers, show no decimal places
    return value.toLocaleString('en-US', { maximumFractionDigits: 0 });
  } else {
    // For decimal numbers, force exactly two decimal places
    return value.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }
}
    
    if (typeof value === 'string') {
      // Check if it's a date string and format it
      const dateRegex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/;
      if (dateRegex.test(value)) {
        try {
          const date = new Date(value);
          return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { 
            hour: '2-digit', 
            minute: '2-digit' 
          });
        } catch (e) {
          return value;
        }
      }
      
      // Check for simple date format
      const simpleDateRegex = /^\d{4}-\d{2}-\d{2}$/;
      if (simpleDateRegex.test(value)) {
        try {
          const date = new Date(value);
          return date.toLocaleDateString();
        } catch (e) {
          return value;
        }
      }
    }
    
    return String(value);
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
      
      const currentChat = chats.find(chat => chat.id === currentChatId);
      const chatTitle = currentChat ? currentChat.title : 'Chat Export';
      
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(16);
      pdf.text(chatTitle, 40, 40);
      
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(10);
      const exportDate = new Date().toLocaleDateString();
      pdf.text(`Exported on: ${exportDate}`, 40, 60);
      
      let yPosition = 90; 
      const lineHeight = 14; 
      const maxWidth = pdfWidth - 2 * pageMargin; 

      for (let i = 0; i < messages.length; i++) {
        const message = messages[i];
        
        yPosition += 10;
        
        let messageText = message.content;
        if (message.sender === "bot") {
          // Clean the text for bot messages
          const sqlBlockRegex = /\[Executing Database Call\]\n```sql\n[\s\S]*?\n```/g;
          messageText = messageText.replace(sqlBlockRegex, '');
          
          const chartInfoRegex = /\[Chart Type:.*?\]/g;
          messageText = messageText.replace(chartInfoRegex, '');
          const periodInfoRegex = /\[Period:.*?\]/g;
          messageText = messageText.replace(periodInfoRegex, '');
          
          // Replace dynamic placeholders like {month}, {total_revenue} with actual values from data
          const result = chartData[i];
          const resultData = result?.rawData;
          if (resultData && resultData.length > 0 && messageText.includes('{')) {
            const firstRow = resultData[0];
            messageText = messageText.replace(/\{([^}]+)\}/g, (match, placeholder) => {
              const [key, format] = placeholder.split(':');
              const lowerKey = key.toLowerCase().trim();
              
              if (Object.prototype.hasOwnProperty.call(firstRow, lowerKey)) {
                let value = firstRow[lowerKey];
                
                if (typeof value === 'string' && !isNaN(parseFloat(value)) && isFinite(parseFloat(value))) {
                  value = parseFloat(value);
                }
                
                if (typeof value === 'number' && format) {
                  const formatMatch = format.match(/\.(\d+)f/);
                  if (formatMatch && formatMatch[1]) {
                    const decimalPlaces = parseInt(formatMatch[1], 10);
                    return value.toLocaleString('en-US', {
                      minimumFractionDigits: decimalPlaces,
                      maximumFractionDigits: decimalPlaces,
                    });
                  }
                }
                
                if (typeof value === 'number') {
                  if (Number.isInteger(value)) {
                    return value.toLocaleString('en-US', { maximumFractionDigits: 0 });
                  } else {
                    return value.toLocaleString('en-US', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2
                    });
                  }
                }
                
                if (lowerKey === 'month' && typeof value === 'string' && /^\d{4}-\d{2}$/.test(value)) {
                  return new Date(`${value}-02`).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
                }
                
                if (lowerKey === 'total_revenue' && typeof value === 'number') {
                  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
                }
                
                return value != null ? String(value) : '';
              }
              return match;
            });
          }
          
          // Auto-extract and display single numeric values from result data
          const isSingleValueResult = resultData && resultData.length === 1;
          if (isSingleValueResult && resultData && resultData.length === 1) {
            const firstRow = resultData[0];
            const importantFieldPattern = /(amount|total|sum|count|balance|revenue|inflow|outflow|cash|position|value|net|profit|loss|expense|income)/i;
            const importantNamePattern = /(name|person|customer|vendor|product|item|category|type|description|title|label|state|region|city|country|location|area|zone|district)/i;
            
            const fieldsToDisplay = Object.entries(firstRow).filter(([key, value]) => {
              if (value === null || value === undefined) {
                return importantFieldPattern.test(key) || importantNamePattern.test(key);
              }
              if (typeof value === 'number') return true;
              if (typeof value === 'string') {
                const trimmedValue = value.trim();
                if (trimmedValue === '') return false;
                if (!isNaN(Number(trimmedValue)) && isFinite(Number(trimmedValue))) {
                  return true;
                }
                if (importantNamePattern.test(key)) {
                  return true;
                }
              }
              return false;
            });
            
            const formatInlineValue = (value: unknown): string => {
              if (value === null || value === undefined) {
                return 'Not available';
              }
              if (typeof value === 'number') {
                return Number.isInteger(value)
                  ? value.toLocaleString('en-US', { maximumFractionDigits: 0 })
                  : value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
              }
              if (typeof value === 'string') {
                const trimmedValue = value.trim();
                if (trimmedValue === '') {
                  return 'Not available';
                }
                const numericValue = Number(trimmedValue);
                if (!isNaN(numericValue) && isFinite(numericValue)) {
                  return Number.isInteger(numericValue)
                    ? numericValue.toLocaleString('en-US', { maximumFractionDigits: 0 })
                    : numericValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
                }
                return trimmedValue;
              }
              return String(value);
            };
            
            if (fieldsToDisplay.length > 0) {
              fieldsToDisplay.forEach(([key, value]) => {
                const fieldName = key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
                const rawValue = value === null || value === undefined ? '' : value.toString().toLowerCase();
                const normalizedText = messageText.toLowerCase();
                const alreadyMentioned =
                  normalizedText.includes(fieldName.toLowerCase()) &&
                  (rawValue ? normalizedText.includes(rawValue) : false);
                
                if (value === 0 || !alreadyMentioned) {
                  const formattedValue = formatInlineValue(value);
                  messageText += `\n\n${fieldName}: ${formattedValue}`;
                }
              });
            }
          }
          
          messageText = messageText.trim();
        }
        
        // Split text into lines that fit within page width
        const textLines = pdf.splitTextToSize(messageText, 
          message.sender === "user" ? maxWidth * 0.7 : maxWidth * 0.8);
        
        // Calculate approximate text height
        const textHeight = textLines.length * lineHeight + 20; // add some margin here if you want to
        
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
        
        // Check if this message has a chart that should be displayed
        // Skip chart rendering for single value results or when showChart is false
        const result = chartData[i];
        console.log('ADarsh Checking chart rendering for message index:', i, 'with chartData:', result);
        const resultData = result?.rawData;
        const isSingleValueResult = resultData && resultData.length === 1;
        const shouldShowChart = result?.showChart !== false;
        const hasValidChartData = result?.data && result?.data?.labels && result?.data?.labels.length > 0;
        
        const hasChartTypeData = message.sender === "bot" && 
                        chartData[i] && 
                        chartData[i] !== null &&
                        // shouldShowChart &&
                        !isSingleValueResult ;
                        // &&
                        // hasValidChartData;
        
        // If this message has a chart, render it directly
        if (hasChartTypeData) {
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
          
          // Check if this is a table/pivotTable type - render as table instead of chart
          const chartTypeForExport = chartData[i].type || (chartData[i].rawData.length > 0 && chartData[i].showChart === false ? 'table' : 'unknown');
          // console.log('Processing chart for export, so heres the chartData', chartData);
          // console.log('Exporting chart of type: ----- testing today', chartTypeForExport);
          const isTableType = chartTypeForExport === 'table' || chartTypeForExport === 'pivotTable';
          // console.log('Is table type: for the i - th chart', isTableType , ' ======   i value here: ',i);
          if (isTableType && chartData[i].rawData && chartData[i].rawData.length > 0 && !hasValidChartData) {
            // Render table data in PDF
            const tableRawData = chartData[i].rawData;
            const columns = Object.keys(tableRawData[0]);
            const maxColumns = 7;
            const maxRows = 5;
            
            // Truncate column names if more than 7 columns
            const displayColumns = columns.slice(0, maxColumns);
            const hasMoreColumns = columns.length > maxColumns;
            
            // Truncate rows if more than 5
            const displayRows = tableRawData.slice(0, maxRows);
            const hasMoreRows = tableRawData.length > maxRows;
            
            // Calculate column width
            const tableWidth = pdfWidth - 2 * pageMargin - 20;
            const colWidth = tableWidth / (displayColumns.length + (hasMoreColumns ? 1 : 0));
            const rowHeight = 18;
            
            // Check if we need a new page for the table
            const tableHeight = (displayRows.length + 1) * rowHeight + 30;
            if (yPosition + tableHeight > pdfHeight - pageMargin) {
              pdf.addPage();
              yPosition = pageMargin + 20;
            }
            
            // Draw table header
            pdf.setFillColor(240, 240, 240);
            pdf.rect(pageMargin, yPosition, tableWidth, rowHeight, 'F');
            pdf.setFont("helvetica", "bold");
            pdf.setFontSize(9);
            pdf.setTextColor(50);
            
            let xPos = pageMargin + 3;
            displayColumns.forEach((col) => {
              const displayCol = col.length > 12 ? col.substring(0, 12) + '...' : col;
              pdf.text(displayCol, xPos, yPosition + 12);
              xPos += colWidth;
            });
            if (hasMoreColumns) {
              pdf.text('...', xPos, yPosition + 12);
            }
            
            yPosition += rowHeight;
            
            // Draw table rows
            pdf.setFont("helvetica", "normal");
            pdf.setFontSize(8);
            pdf.setTextColor(80);
            
            displayRows.forEach((row, rowIdx) => {
              // Alternate row background
              if (rowIdx % 2 === 0) {
                pdf.setFillColor(250, 250, 250);
                pdf.rect(pageMargin, yPosition, tableWidth, rowHeight, 'F');
              }
              
              xPos = pageMargin + 3;
              displayColumns.forEach((col) => {
                let cellValue = row[col] != null ? String(row[col]) : '';
                cellValue = cellValue.length > 15 ? cellValue.substring(0, 15) + '...' : cellValue;
                pdf.text(cellValue, xPos, yPosition + 12);
                xPos += colWidth;
              });
              if (hasMoreColumns) {
                pdf.text('...', xPos, yPosition + 12);
              }
              
              yPosition += rowHeight;
            });
            
            // Show "more rows" indicator
            if (hasMoreRows) {
              pdf.setFont("helvetica", "italic");
              pdf.setFontSize(8);
              pdf.setTextColor(120);
              pdf.text(`... and ${tableRawData.length - maxRows} more rows`, pageMargin, yPosition + 10);
              yPosition += 20;
            }
            
            yPosition += 10;
            
          } else if(hasValidChartData) {
            // Render as chart
            try {
              // Create canvas element with higher resolution for chart rendering
              const canvas = document.createElement('canvas');
              
              // Set higher resolution but maintain the aspect ratio from the UI
              const scale = window.devicePixelRatio * 1.5; // Slightly reduced scaling for better fit
              
              // Use a 16:9 aspect ratio which is common for charts
              canvas.width = 1600; 
              canvas.height = 900;
              canvas.style.width = '1200px'; 
              canvas.style.height = '675px';
              document.body.appendChild(canvas);

              // Set canvas context to have higher resolution
              const ctx = canvas.getContext('2d');
              if (ctx) {
                ctx.scale(scale, scale); // Scale the context for higher resolution
              }
              
              const { Chart, registerables } = await import('chart.js');
              Chart.register(...registerables);
              
              // Map custom chart types to valid Chart.js types
              let validChartType = chartData[i].type;
              const isPieType = ['pie', 'halfPie', 'hollowPie'].includes(validChartType);
              
              if (validChartType === 'halfPie') {
                validChartType = 'pie';
              } else if (validChartType === 'hollowPie') {
                validChartType = 'doughnut';
              } else if (validChartType === 'stackedBar' || validChartType === 'stripedBar') {
                validChartType = 'bar';
              } else if (validChartType === 'stackedColumn') {
                validChartType = 'bar';
              } else if (validChartType === 'barLine') {
                validChartType = 'bar'; // Will use mixed chart later if needed
              } else if (validChartType === 'lineWithValues') {
                validChartType = 'line';
              } else if (validChartType === 'area') {
                validChartType = 'line';
              }
              
              // Build chart options based on chart type
              const chartOptions: any = {
                responsive: false,
                animation: false,  
                devicePixelRatio: scale, 
                plugins: {
                  legend: {
                    position: 'top',
                    labels: {
                      font: {
                        size: 24, 
                        family: 'Arial',
                      },
                      padding: 20,
                      color: '#333',
                      boxWidth: 14,
                      usePointStyle: true,
                    },
                  },
                  title: {
                    display: false,
                  },
                  tooltip: {
                    enabled: false,
                  },
                  datalabels: {
                    display: false, // Disable data point labels
                  }
                },
                layout: {
                  padding: {
                    top: 10,
                    right: 20,
                    bottom: 10,
                    left: 10
                  }
                },
              };
              
              // Add scales only for non-pie charts
              if (!isPieType) {
                chartOptions.scales = {
                  x: {
                    display: true,
                    grid: {
                      display: false,
                      drawBorder: true,
                    },
                    ticks: {
                      font: {
                        size: 22, 
                        weight: 'normal',
                      },
                      color: '#333',
                      maxRotation: 45,
                      minRotation: 0,
                      callback: function(value: any, index: number, ticks: any) {
                        // Get the label value
                        const label = this.getLabelForValue(value);
                        if (typeof label === 'string' && label.length > 21) {
                          return label.substring(0, 21) + '...';
                        }
                        return label;
                      }
                    },
                  },
                  y: {
                    display: true,
                    beginAtZero: true,
                    grid: {
                      display: true,
                      color: 'rgba(200, 200, 200, 0.4)', // Faded grid lines
                      drawBorder: true,
                    },
                    ticks: {
                      font: {
                        size: 22, 
                        weight: 'normal',
                      },
                      color: '#333',
                      precision: 0,
                    },
                  },
                };
                chartOptions.elements = {
                  line: {
                    tension: 0.3,
                    borderWidth: 2,
                  },
                  point: {
                    radius: 3, 
                    hoverRadius: 4,
                    borderWidth: 1.5,
                  },
                  bar: {
                    borderWidth: 1,
                    borderColor: '#fff',
                  }
                };
              }
              
              const chart = new Chart(canvas, {
                type: validChartType, 
                data: chartData[i].data, 
                options: chartOptions
              });
            
              // Wait for chart rendering to complete
              await new Promise(resolve => setTimeout(resolve, 500));
              
              // Get image from canvas with higher quality setting
              const chartImgData = canvas.toDataURL('image/png', 1.0);
              
              // Clean up
              chart.destroy();
              document.body.removeChild(canvas);
              
              const chartWidth = pdfWidth - 2 * pageMargin - 20; // Full width with small right margin
              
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
          } else {
            // If chart data is not valid, show a placeholder message
            pdf.setTextColor(150);
            pdf.setFont("helvetica", "italic");
            pdf.text("Chart data is not available for this message.", pageMargin, yPosition);
            yPosition += lineHeight + 10;
          }
        }
        
        if (i < messages.length - 1) {
          pdf.setDrawColor(230);
          pdf.line(pageMargin, yPosition, pdfWidth - pageMargin, yPosition);
          yPosition += 10; 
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

  const handleFeedbackSubmit = useCallback(async (
    type: "incorrect" | "incomplete" | "irrelevant" | "other" | "",
    comment: string,
    messageId?: string
  ) => {
    if (!currentChatId || !messageId) return;
    
    try {
      const message = currentMessages.find(m => m.guid === messageId);
      if (!message) return;

      // Find the user message that came before this bot response
      const messageIndex = currentMessages.findIndex(m => m.guid === messageId);
      const userMessage = messageIndex > 0 ? currentMessages[messageIndex - 1] : null;

      await chatAPI.createChatFeedback({
        messageId,
        feedbackType: type || "unspecified",
        comment,
        userMessage: userMessage?.content,
        botMessage: message.content
      });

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
  }, [currentChatId, currentMessages, toast]);

  // Function to toggle showing only favorite messages
  const toggleFavorites = useCallback(() => {
    setShowFavorites(prev => !prev);
  }, []);

  // Filter messages to only show favorites if needed
  const displayedMessages = showFavorites
    ? currentMessages.filter((message, index) => {
        if (message.sender === 'bot') {
          return isConversationFavorited(index);
        } else if (message.sender === 'user') {
          // Show user message if the next message (bot response) is favorited
          const nextIndex = index + 1;
          return nextIndex < currentMessages.length && 
                 currentMessages[nextIndex].sender === 'bot' && 
                 isConversationFavorited(nextIndex);
        }
        return false;
      })
    : currentMessages;

  // Add this function to download chart as image
  const handleDownloadChart = useCallback(async (messageId: number) => {
    const chartContainer = chartContainerRefs.current.get(messageId);
    if (!chartContainer || !chartData[messageId]) return;

    try {
      // Find the canvas element in the chart container
      const canvas = chartContainer.querySelector('canvas');
      if (!canvas) {
        toast.toast({
          variant: "destructive",
          title: "Error",
          description: "Chart canvas not found. Please try again."
        });
        return;
      }

      // Create a new canvas with white background
      const tempCanvas = document.createElement('canvas');
      const tempContext = tempCanvas.getContext('2d');
      
      // Set canvas dimensions to match the original
      tempCanvas.width = canvas.width;
      tempCanvas.height = canvas.height;
      
      // Fill with white background
      tempContext.fillStyle = 'white';
      tempContext.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
      
      // Draw the original chart on top of the white background
      tempContext.drawImage(canvas, 0, 0);

      // Convert the new canvas to blob
      tempCanvas.toBlob((blob) => {
        if (!blob) {
          toast.toast({
            variant: "destructive", 
            title: "Error",
            description: "Failed to generate chart image."
          });
          return;
        }

        // Create download link
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        
        // Generate filename based on chart type and timestamp
        const timestamp = new Date().toISOString().slice(0, 19).replace(/[:.]/g, '-');
        const chartType = chartData[messageId].type || 'chart';
        link.download = `chart-${chartType}-${timestamp}.png`;
        
        // Trigger download
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        toast.toast({
          title: "Chart Downloaded",
          description: "Chart saved as PNG image with white background."
        });
      }, 'image/png', 1.0);
    } catch (error) {
      console.error('Error downloading chart:', error);
      toast.toast({
        variant: "destructive",
        title: "Error", 
        description: "Failed to download chart. Please try again."
      });
    }
  }, [chartData, toast]);

  // Add useEffect to clear chart data when switching chats
  useEffect(() => {
    // Clear chart data when switching to a different chat
    setChartData({});
    setFetchingChartData({});
    setCopiedMessageId(null);
  }, [currentChatId]);

  useEffect(() => {
    if (chats.length === 0) {
      const token = localStorage.getItem('token');
      if (token) {
        loadChats();
      }
    }
  }, []);

  // Add this function to force refresh chart data
  const forceRefreshChartData = useCallback((messageIndex: number) => {
    setChartData(prev => {
      const newData = { ...prev };
      delete newData[messageIndex];
      return newData;
    });
    setFetchingChartData(prev => {
      const newData = { ...prev };
      delete newData[messageIndex];
      return newData;
    });
  }, []);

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
              {!currentChatId 
                ? "Welcome to ConvBI Assistant" 
                : showFavorites 
                  ? "No favorite messages yet" 
                  : "Start a new conversation"
              }
            </h2>
            <p className="text-muted-foreground max-w-md">
              {!currentChatId 
                ? "Create a new chat to start having conversations with your AI assistant."
                : showFavorites 
                  ? "Mark messages as favorites by clicking the star icon next to them." 
                  : "Get expert guidance powered by AI. Ask any question to begin your conversation."
              }
            </p>
            {!currentChatId && (
              <Button 
                onClick={async () => {
                  try {
                    await createNewChat();
                  } catch (error) {
                    console.error('Failed to create chat:', error);
                  }
                }}
                className="mt-4"
              >
                <MessageSquarePlus className="w-4 h-4 mr-2" />
                Create New Chat
              </Button>
            )}
            {showFavorites && currentChatId && (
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
            const messageIndex = showFavorites ? currentMessages.findIndex(m => m.guid === message.guid) : index;
            const actualIndex = messageIndex === -1 ? index : messageIndex;
            
            return (
              <div key={message.guid} className={cn("flex", message.sender === "user" ? "justify-end" : "justify-start")}>
                <div className={cn("max-w-[85%] group", message.sender === "user" ? "sm:max-w-[70%]" : "sm:max-w-[75%]",{'min-w-[35rem]': message.sender === 'bot' && chartData[actualIndex] && chartData[actualIndex].showChart === true})}>
                  <Card className={cn("p-4 shadow-sm", message.sender === "user" ? "bg-slate-100 text-primary-foreground rounded-tr-none rounded-br-3xl rounded-l-3xl text-black" : "bg-gray-100 rounded-tl-none rounded-bl-3xl rounded-r-3xl")}>
                    {/* Message content */}
                    {message.sender === "bot" 
                      ? renderMessageContent(message.content, actualIndex)
                      : editingMessageId === actualIndex ? (
                          <div className="space-y-3">
                            <EditingChatTextarea
                              value={editText}
                              onChange={handleEditChange}
                              className="min-h-[1rem] min-w-[40rem] border-none text-md "
                              placeholder="Edit your message..."
                            />
                            <div className="flex gap-2 justify-end">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={handleCancelEdit}
                                className="rounded-3xl"
                              >
                                Cancel
                              </Button>
                              <Button
                                size="sm"
                                onClick={handleSaveEdit}
                                disabled={!editText.trim() || isLoading}
                                className="rounded-3xl"
                              >
                                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Send"}
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <div className="whitespace-pre-wrap text-base leading-relaxed">{message.content}</div>
                        )
                    }
                  </Card>
                  
                  {/* Action buttons for user messages */}
                  {message.sender === "user" && (
                    <div className="flex justify-end mt-1 px-4 space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-7 w-7 rounded-full bg-gray-50 hover:bg-gray-200" 
                        onClick={() => handleStartEdit(actualIndex, message.content)}
                        disabled={isLoading || editingMessageId !== null || regeneratingMessageIndex !== null}
                        title={editingMessageId !== null ? "Already editing a message" : "Edit message"}
                      >
                        <Edit3 size={14} />
                        <span className="sr-only">Edit Message</span>
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-7 w-7 rounded-full bg-gray-50 hover:bg-gray-200" 
                        onClick={() => handleCopyText(actualIndex, message.content)}
                        disabled={regeneratingMessageIndex !== null}
                      >
                        {copiedMessageId === actualIndex ? <Check size={14} /> : <Copy size={14} />}
                        <span className="sr-only">
                          {chartData[index] && chartData[index] !== null && chartData[index].rawData 
                            ? "Copy Table Data" 
                            : "Copy Text"
                          }
                        </span>
                      </Button>
                    </div>
                  )}
                  
                  {/* Action buttons for bot messages */}
                  {message.sender === "bot" && (
                    <div className="flex justify-end mt-1 px-4 space-x-1 opacity-100 group-hover:opacity-100 transition-opacity">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-7 w-7 rounded-full bg-gray-50 hover:bg-gray-200" 
                        onClick={() => handleToggleConversationFavorite(actualIndex)}
                        disabled={regeneratingMessageIndex === actualIndex || fetchingChartData[actualIndex] || togglingFavoriteIndex === actualIndex}
                      >
                        {togglingFavoriteIndex === actualIndex || fetchingChartData[actualIndex] ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : isConversationFavorited(actualIndex) ? 
                          <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" /> : 
                          <StarOff className="h-4 w-4" />
                        }
                        <span className="sr-only">
                          {togglingFavoriteIndex === actualIndex ? "Updating favorite..." : fetchingChartData[actualIndex] ? "Loading..." : isConversationFavorited(actualIndex) ? "Unfavorite Conversation" : "Favorite Conversation"}
                        </span>
                      </Button>
                      
                      {/* Regenerate button with spinning animation */}
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-7 w-7 rounded-full bg-gray-50 hover:bg-gray-200" 
                        onClick={() => handleRegenerateResponse(actualIndex)}
                        disabled={isLoading || regeneratingMessageIndex !== null || fetchingChartData[actualIndex]}
                      >
                        {fetchingChartData[actualIndex] ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : (
                          <RefreshCw 
                            size={14} 
                            className={`${regeneratingMessageIndex === actualIndex ? 'animate-spin' : ''}`}
                          />
                        )}
                        <span className="sr-only">
                          {fetchingChartData[actualIndex] ? "Loading..." : regeneratingMessageIndex === actualIndex ? "Regenerating..." : "Regenerate Response"}
                        </span>
                      </Button>
                      
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-7 w-7 rounded-full bg-gray-50 hover:bg-gray-200" 
                        onClick={() => handleCopyText(actualIndex, message.content)}
                        disabled={regeneratingMessageIndex === actualIndex || fetchingChartData[actualIndex]}
                      >
                        {fetchingChartData[actualIndex] ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : copiedMessageId === actualIndex ? (
                          <Check size={14} />
                        ) : (
                          <Copy size={14} />
                        )}
                        <span className="sr-only">
                          {fetchingChartData[actualIndex] ? "Loading..." : chartData[actualIndex] && chartData[actualIndex] !== null && chartData[actualIndex].rawData 
                            ? "Copy Table Data" 
                            : "Copy Text"
                        }
                        </span>
                      </Button>

                      {/* Add Download Chart button - only show if there's chart data */}
                      {chartData[actualIndex] && chartData[actualIndex] !== null && chartData[actualIndex].showChart && (
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-7 w-7 rounded-full bg-gray-50 hover:bg-gray-200" 
                          onClick={() => handleDownloadChart(actualIndex)}
                          disabled={regeneratingMessageIndex === actualIndex || fetchingChartData[actualIndex]}
                          title="Download Chart as Image"
                        >
                          {fetchingChartData[actualIndex] ? (
                            <Loader2 size={14} className="animate-spin" />
                          ) : (
                            <Download size={14} />
                          )}
                          <span className="sr-only">
                            {fetchingChartData[actualIndex] ? "Loading..." : "Download Chart"}
                          </span>
                        </Button>
                      )}
                      
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-7 w-7 rounded-full bg-gray-50 hover:bg-gray-200" 
                        onClick={() => handleThumbsUp(message.guid)}
                        disabled={regeneratingMessageIndex === actualIndex || likedMessages[message.guid] || fetchingChartData[actualIndex]}
                      >
                        {fetchingChartData[actualIndex] ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : (
                          <ThumbsUpIcon 
                            size={14} 
                            className={cn(
                              likedMessages[message.guid] ? "text-green-600 fill-green-600" : "text-gray-600"
                            )}
                          />
                        )}
                        <span className="sr-only">
                          {fetchingChartData[index] ? "Loading..." : likedMessages[message.guid] ? "Already Liked" : "Thumbs Up"}
                        </span>
                      </Button>
                      
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-7 w-7 rounded-full bg-gray-50 hover:bg-gray-200" 
                        onClick={() => {
                          setFeedbackMessageId(message.guid);
                          setFeedbackOpen(true);
                        }}
                        disabled={regeneratingMessageIndex === actualIndex || fetchingChartData[actualIndex]}
                      >
                        {fetchingChartData[actualIndex] ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : (
                          <ThumbsDownIcon size={14} />
                        )}
                        <span className="sr-only">
                          {fetchingChartData[index] ? "Loading..." : "Thumbs Down"}
                        </span>
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {showScrollToBottom && (
        <div className="absolute bottom-24 left-1/2 -translate-x-1/2 z-30">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="rounded-full shadow-lg h-12 w-12 bg-white"
                  onClick={() => {
                    chatContentRef.current?.scrollTo({
                      top: chatContentRef.current.scrollHeight,
                      behavior: "smooth"
                    });
                  }}
                >
                  <ArrowDownCircle className="h-6 w-6" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Scroll to recent messages</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      )}

      {/* Chat Input Section */}
      {currentChatId && (
      <div className="p-4 border-t bg-white">
        <div className="flex gap-2 mx-[20%]">
          <Input
            ref={inputRef}
            value={input}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder="Type your message here..."
            className="flex-1 rounded-md border-gray-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            disabled={isLoading}
          />
          <Button
            onClick={handleSend}
            className="whitespace-nowrap gradient-primary"
            disabled={isLoading}
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <Send className="h-4 w-4 mr-1" />
                Send
              </>
            )}
          </Button>
        </div>
      </div>)
      }
      
      {/* Feedback Dialog */}
      <FeedbackDialog
        open={feedbackOpen}
        onOpenChange={setFeedbackOpen}
        onSubmit={handleFeedbackSubmit}
        messageId={feedbackMessageId}
      />

      {/* Maximized Chart/Table Dialog */}
      {maximizedMessageId !== null && chartData[maximizedMessageId] && chartData[maximizedMessageId] !== null && (
        <Dialog open={maximizedMessageId !== null} onOpenChange={(open) => !open && setMaximizedMessageId(null)} >
          <DialogContent className="max-w-[95vw] max-h-[95vh] w-[95vw] h-[95vh] p-0 translate-x-[-50%] translate-y-[-50%] left-[50%] top-[50%] flex flex-col">
            <DialogHeader className="px-6 py-4 border-b flex flex-row items-center justify-between flex-shrink-0">
              <DialogTitle className="m-0">
                {chartData[maximizedMessageId].showChart ? 'Chart View' : 'Table View'}
              </DialogTitle>
              <div className="flex gap-2 pr-4">
                {chartData[maximizedMessageId].showChart && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDownloadChart(maximizedMessageId)}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download
                  </Button>
                )}
                {!chartData[maximizedMessageId].showChart && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const fullData = convertTableToTSV(chartData[maximizedMessageId].rawData);
                      navigator.clipboard.writeText(fullData).then(() => {
                        toast.toast({
                          title: "Full Dataset Copied",
                          description: `Copied ${chartData[maximizedMessageId].rawData.length} rows to clipboard.`
                        });
                      });
                    }}
                  >
                    <Copy className="h-4 w-4 mr-2" />
                    Copy All Data
                  </Button>
                )}
              </div>
            </DialogHeader>
            <div className="flex-1 overflow-auto p-6 min-h-0 flex flex-col">
              {chartData[maximizedMessageId].showChart ? (
                <div 
                  className="relative pdf-chart w-full flex-1" 
                  style={{ minHeight: '600px', height: '100%' }}
                  ref={(el) => {
                    if (el) {
                      chartContainerRefs.current.set(maximizedMessageId, el);
                    }
                  }}
                >
                  <ElementRenderer 
                    key={`maximized-${chartData[maximizedMessageId].id}`}
                    element={{
                      id: chartData[maximizedMessageId].id,
                      type: chartData[maximizedMessageId].type,
                      chartData: chartData[maximizedMessageId].data,
                      axisInfo: {
                         xAxisColumn: chartData[maximizedMessageId].xAxisColumn,
                         yAxisColumns: chartData[maximizedMessageId].yAxisColumns,
                         isDateAxis: chartData[maximizedMessageId].isDateAxis,
                      },
                      size: { width: '100%', height: '100%' },
                      isChatbotChart: true
                    }} 
                    onUpdate={() => {}}
                    onDownloadChart={() => handleDownloadChart(maximizedMessageId)}
                  />
                </div>
              ) : (
                <div className="bg-white rounded-lg border border-gray-200 overflow-hidden flex flex-col h-full">
                  <div className="p-4 bg-gray-50 border-b flex-shrink-0">
                    <h4 className="text-sm font-medium text-gray-700">
                      Here's your requested Data ({chartData[maximizedMessageId].rawData?.length} rows)
                    </h4>
                  </div>
                  <div className="overflow-auto flex-1 min-h-0">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50 sticky top-0">
                        <tr>
                          {chartData[maximizedMessageId].rawData?.length > 0 && 
                            Object.keys(chartData[maximizedMessageId].rawData[0]).map((column) => (
                              <th
                                key={column}
                                className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                              >
                                {column}
                              </th>
                            ))
                          }
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {chartData[maximizedMessageId].rawData?.map((row, index) => (
                          <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                            {Object.entries(row).map(([key, value]) => (
                              <td
                                key={key}
                                className="px-4 py-3 text-sm text-gray-900 whitespace-nowrap"
                              > 
                                {key.toUpperCase() === 'MONTH' && typeof value === 'string' && /^\d{4}-\d{2}$/.test(value)
                                  ? new Date(`${value}-02`).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
                                  : formatTableValue(value)}
                              </td>
                            ))}
                          </tr>
                        )) || []}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default ChatbotPage;
