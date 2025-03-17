import React, { useState, useRef, useEffect, useCallback } from "react";
import { Layout, Input, Button } from "antd";
import { SendOutlined } from "@ant-design/icons";

const { Content } = Layout;

const ChatbotPage: React.FC = () => {
  const [messages, setMessages] = useState<{ sender: string; text: string }[]>(
    []
  );
  const [input, setInput] = useState<string>("");
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setInput(e.target.value);
    },
    []
  );

  const handleSend = useCallback(() => {
    if (input.trim() === "") return;

    const userMessage = { sender: "user", text: input };
    setMessages((prevMessages) => [...prevMessages, userMessage]);
    setInput("");

    const currentInput = input;

    setTimeout(() => {
      setMessages((prevMessages) => [
        ...prevMessages,
        {
          sender: "bot",
          text: `Thank you for your message: "${currentInput}". How can I assist you further?`,
        },
      ]);
    }, 1000);
  }, [input]);

  const handleExpand = () => {
    setIsExpanded(true);
  };

  const handleCollapse = () => {
    setIsExpanded(false);
  };

  return (
    <Layout
      style={{
        minHeight: "90vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#f5f5f5",
        paddingTop: "40px",
        paddingBottom: "40px",
      }}
    >
      <Content
        style={{
          width: "100%",
          maxWidth: "900px",
          textAlign: "center",
          padding: "30px",
          paddingTop: "200px",
          background: "#fff",
          borderRadius: "16px",
          boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "20px",
        }}
      >
        <h1
          style={{
            fontSize: "26px",
            marginTop: `-12%`,
            fontWeight: "bold",
            marginBottom: "10px",
          }}
        >
          How can I assist you today?
        </h1>
        <p style={{ color: "#666", fontSize: "16px", lineHeight: "1.5" }}>
          Get expert guidance powered by AI agents specializing in Sales,
          Marketing, and Negotiation. Choose the agent that suits your needs and
          start your conversation with ease.
        </p>

        <div
          style={{
            width: "100%",
            position: "relative",
            flexGrow: 1,
            display: "flex",
            flexDirection: "column",
            height: isExpanded ? "500px" : "30%", // Adjust height based on expanded state
            transition: "height 0.3s ease",
          }}
        >
          <div
            ref={scrollRef}
            style={{
              width: "100%",
              flexGrow: 1,
              overflowY: "auto",
              padding: "10px",
              background: "#ffffff",
              borderRadius: "10px",
              marginBottom: "60px",
            }}
          >
            {messages.map((message, index) => (
              <div
                key={index}
                style={{
                  textAlign: message.sender === "user" ? "right" : "left",
                  marginBottom: "10px",
                }}
              >
                <span
                  style={{
                    display: "inline-block",
                    padding: "10px",
                    borderRadius: "10px",
                    background:
                      message.sender === "user" ? "#0c3049" : "#e0e0e0",
                    color: message.sender === "user" ? "#fff" : "#000",
                  }}
                >
                  {message.text}
                </span>
              </div>
            ))}
          </div>

          <div
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              background: "#fff",
              borderRadius: "12px",
              boxShadow: "0 4px 8px rgba(0,0,0,0.1)",
              border: "1px solid #ddd",
              padding: "4px",
              position: "absolute",
              bottom: "0",
            }}
            onClick={handleExpand}
          >
            <Input
              placeholder="Type your message..."
              value={input}
              onChange={handleInputChange}
              onPressEnter={handleSend}
              style={{
                border: "none",
                padding: "14px",
                fontSize: "16px",
                flexGrow: 1,
                borderRadius: "12px 0 0 12px",
              }}
              aria-label="Message input"
            />
            <Button
              type="primary"
              icon={<SendOutlined />}
              onClick={handleSend}
              style={{
                borderRadius: "0 12px 12px 0",
                background: "#0c3049",
                border: "none",
                padding: "14px 18px",
                height: "100%",
              }}
              aria-label="Send message"
            />
          </div>
        </div>
      </Content>
    </Layout>
  );
};

export default ChatbotPage;
