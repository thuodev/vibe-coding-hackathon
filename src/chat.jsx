import { useState, useEffect, useRef } from "react";
import { Client } from "@gradio/client";
import { signOut } from "firebase/auth";
import { auth } from "./firebase";
import { useNavigate } from "react-router-dom";
import { useUser } from "./contexts/UserContext";
import { PAYMENT_PLANS } from "./services/intasend";
import toast from "react-hot-toast";

export default function Chat() {
  const { user, userData, incrementMessageCount, canSendMessage, getRemainingMessages, isDemoMode } = useUser();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [client, setClient] = useState(null);
  const [isConnecting, setIsConnecting] = useState(true);
  const [connectionError, setConnectionError] = useState(null);
  const messagesEndRef = useRef(null);
  const navigate = useNavigate();

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  // Connect to the HF Space once on mount
  useEffect(() => {
    const initClient = async () => {
      try {
        setIsConnecting(true);
        setConnectionError(null);
        
        // Try multiple models for better reliability
        let c;
        const models = [
          "microsoft/DialoGPT-medium",
          "microsoft/DialoGPT-small", 
          "microsoft/DialoGPT-large"
        ];
        
        for (const model of models) {
          try {
            console.log(`Trying to connect to ${model}...`);
            c = await Client.connect(model, {
              timeout: 8000, // 8 second timeout
              retry: 2 // retry 2 times
            });
            console.log(`Successfully connected to ${model}`);
            break;
          } catch (modelErr) {
            console.warn(`Failed to connect to ${model}:`, modelErr);
            continue;
          }
        }
        
        if (!c) {
          throw new Error("All models failed to connect");
        }
        
        setClient(c);
        setIsConnecting(false);
        
        // Add welcome message
        setMessages([
          {
            role: "bot",
            content: `Hello ${userData?.displayName || user?.displayName}! 👋 I'm your AI study companion. I can help you with:\n\n📚 Homework questions\n🔬 Science explanations\n📝 Essay writing\n🧮 Math problems\n💡 Study tips\n\nWhat would you like to work on today?`,
            type: "welcome"
          }
        ]);
      } catch (err) {
        console.error("Connection error:", err);
        setConnectionError("Failed to connect to AI service. Please try again later.");
        setIsConnecting(false);
        setMessages([
          {
            role: "bot",
            content: "Sorry, I'm having trouble connecting right now. Please check your internet connection and try again.",
            type: "error"
          }
        ]);
        
        // Add retry button
        setConnectionError("Failed to connect to AI service. Click 'Retry' to try again.");
        
        // Auto-activate demo mode after 3 seconds if connection fails
        setTimeout(() => {
          if (!client) {
            console.log("Auto-activating demo mode due to connection failure");
            handleMockMode();
          }
        }, 3000);
      }
    };
    
    if (userData) {
      initClient();
    }
  }, [userData, user?.displayName]);

  const sendMessage = async (text) => {
    if (!client || isTyping) return;

    // Check if user can send message based on subscription
    if (!canSendMessage()) {
      toast.error("You've reached your message limit for today. Please upgrade to continue chatting!");
      return;
    }

    setIsTyping(true);

    // Add user message
    setMessages((prev) => [
      ...prev,
      { role: "user", content: text }
    ]);

    // Show typing indicator
    setMessages((prev) => [
      ...prev,
      { role: "bot", content: "Thinking...", type: "typing" }
    ]);

    try {
      // Check if we're in mock mode
      if (client.isMock) {
        // Simulate AI thinking time
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Get mock response
        const mockResponse = getMockResponse(text);
        
        // Remove typing indicator and add bot response
        setMessages((prev) => [
          ...prev.slice(0, -1),
          { role: "bot", content: mockResponse }
        ]);
      } else {
        // Real AI service
        const result = await client.predict("/predict", [text, []]);
        
        // Remove typing indicator and add bot response
        setMessages((prev) => [
          ...prev.slice(0, -1),
          { role: "bot", content: result.data[0] }
        ]);
      }

      // Increment message count
      await incrementMessageCount();
    } catch (err) {
      console.error("Prediction error:", err);
      // Remove typing indicator and add error message
      setMessages((prev) => [
        ...prev.slice(0, -1),
        { 
          role: "bot", 
          content: "I'm sorry, I'm having trouble processing your request right now. Please try again in a moment.",
          type: "error"
        }
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSend = () => {
    if (!input.trim() || isTyping || !client) return;
    sendMessage(input);
    setInput("");
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate("/");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const handleRetryConnection = async () => {
    setConnectionError(null);
    setMessages([]);
    setIsConnecting(true);
    
    try {
      // Try multiple models for better reliability
      let c;
      const models = [
        "microsoft/DialoGPT-medium",
        "microsoft/DialoGPT-small", 
        "microsoft/DialoGPT-large"
      ];
      
      for (const model of models) {
        try {
          console.log(`Retrying connection to ${model}...`);
          c = await Client.connect(model, {
            timeout: 8000,
            retry: 2
          });
          console.log(`Successfully connected to ${model}`);
          break;
        } catch (modelErr) {
          console.warn(`Failed to connect to ${model}:`, modelErr);
          continue;
        }
      }
      
      if (!c) {
        throw new Error("All models failed to connect");
      }
      
      setClient(c);
      setIsConnecting(false);
      
      // Add welcome message
      setMessages([
        {
          role: "bot",
          content: `Hello ${userData?.displayName || user?.displayName}! 👋 I'm your AI study companion. I can help you with:\n\n📚 Homework questions\n🔬 Science explanations\n📝 Essay writing\n🧮 Math problems\n💡 Study tips\n\nWhat would you like to work on today?`,
          type: "welcome"
        }
      ]);
      
      toast.success("AI service connected successfully!");
    } catch (err) {
      console.error("Retry connection error:", err);
      setConnectionError("Failed to connect to AI service. Please try again later.");
      setIsConnecting(false);
      setMessages([
        {
          role: "bot",
          content: "Sorry, I'm having trouble connecting right now. Please check your internet connection and try again.",
          type: "error"
        }
      ]);
    }
  };

  // Mock AI responses for offline demo mode
  const getMockResponse = (userMessage) => {
    const message = userMessage.toLowerCase();
    
    // Study-related responses
    if (message.includes('math') || message.includes('calculate') || message.includes('equation')) {
      return "Great question! For math problems, I can help you break them down step by step. Could you share the specific equation or problem you're working on? I'll guide you through the solution process.";
    }
    
    if (message.includes('science') || message.includes('biology') || message.includes('chemistry') || message.includes('physics')) {
      return "Science is fascinating! I can explain complex concepts in simple terms. What specific topic are you studying? I can help with definitions, processes, and real-world examples.";
    }
    
    if (message.includes('essay') || message.includes('write') || message.includes('paragraph')) {
      return "Writing essays can be challenging! I can help you with structure, thesis statements, and organizing your ideas. What type of essay are you working on?";
    }
    
    if (message.includes('history') || message.includes('historical')) {
      return "History helps us understand the present! I can explain historical events, figures, and their significance. What period or event are you studying?";
    }
    
    if (message.includes('english') || message.includes('grammar') || message.includes('literature')) {
      return "English and literature are wonderful subjects! I can help with grammar rules, literary analysis, and understanding complex texts. What specific area do you need help with?";
    }
    
    if (message.includes('study') || message.includes('exam') || message.includes('test')) {
      return "Studying effectively is key to success! I can share study techniques like spaced repetition, active recall, and creating mind maps. What subject are you preparing for?";
    }
    
    if (message.includes('hello') || message.includes('hi') || message.includes('hey')) {
      return `Hello ${userData?.displayName || 'there'}! 👋 I'm your AI study companion. I can help you with homework, explain concepts, and provide study tips. What would you like to work on today?`;
    }
    
    // Default helpful response
    return "That's an interesting question! I'm here to help you with your studies. I can assist with homework, explain concepts, provide examples, and give study tips. What specific topic or question would you like to explore?";
  };

  const handleMockMode = () => {
    setConnectionError(null);
    setClient({ isMock: true }); // Set mock client
    setIsConnecting(false);
    
    // Add welcome message
    setMessages([
      {
        role: "bot",
        content: `Hello ${userData?.displayName || user?.displayName}! 👋 I'm your AI study companion in Demo Mode.\n\n📚 I can help you with:\n🔬 Science explanations\n📝 Essay writing\n🧮 Math problems\n💡 Study tips\n\nWhat would you like to work on today?`,
        type: "welcome"
      }
    ]);
    
    toast.success("Demo Mode activated! AI responses are simulated for demonstration.");
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const getCurrentPlan = () => {
    if (!userData) return PAYMENT_PLANS.BASIC;
    return PAYMENT_PLANS[userData.subscription.plan.toUpperCase()] || PAYMENT_PLANS.BASIC;
  };

  if (isConnecting) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Connecting to your AI study companion...</p>
          </div>
        </div>
      </div>
    );
  }

  const currentPlan = getCurrentPlan();
  const remainingMessages = getRemainingMessages();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-lg">M</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-800">MindMate</h1>
              <p className="text-sm text-gray-500">Your AI Study Companion</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
                         {/* Demo Mode Indicator */}
             {isDemoMode && (
               <div className="bg-yellow-100 border border-yellow-300 rounded-lg px-3 py-1">
                 <span className="text-yellow-800 text-xs font-medium">Demo Mode</span>
               </div>
             )}
             
             {/* Demo Mode Activation Button */}
             {!client && (
               <button
                 onClick={handleMockMode}
                 className="bg-blue-600 text-white px-3 py-1 rounded-lg text-xs font-medium hover:bg-blue-700 transition"
               >
                 🚀 Activate Demo
               </button>
             )}
            
            {/* Subscription Status */}
            <div className="text-right">
              <div className="text-sm text-gray-600">
                {currentPlan.name} Plan
              </div>
              <div className="text-xs text-gray-500">
                {typeof remainingMessages === 'number' 
                  ? `${remainingMessages} messages left`
                  : 'Unlimited messages'
                }
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <img 
                src={userData?.photoURL || user?.photoURL} 
                alt={userData?.displayName || user?.displayName}
                className="w-8 h-8 rounded-full"
              />
              <span className="text-sm font-medium text-gray-700">
                {userData?.displayName || user?.displayName}
              </span>
            </div>
            
            <div className="flex space-x-2">
              <button
                onClick={() => navigate('/account')}
                className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-md transition"
              >
                Account
              </button>
              <button
                onClick={handleLogout}
                className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-md transition"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Chat Container */}
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          {/* Messages */}
          <div className="h-96 overflow-y-auto p-4 space-y-4">
            {connectionError && (
              <div className="text-center p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-600 text-sm">{connectionError}</p>
                <div className="flex space-x-3 justify-center mt-3">
                  <button 
                    onClick={handleRetryConnection}
                    className="px-4 py-2 bg-red-600 text-white rounded-md text-sm hover:bg-red-700 transition"
                  >
                    Retry Connection
                  </button>
                  <button 
                    onClick={handleMockMode}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700 transition"
                  >
                    🚀 Activate Demo Mode
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Demo Mode provides realistic AI responses for demonstration purposes
                </p>
              </div>
            )}
            
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                    msg.role === "user"
                      ? "bg-blue-600 text-white"
                      : msg.type === "welcome"
                      ? "bg-green-50 border border-green-200 text-green-800"
                      : msg.type === "error"
                      ? "bg-red-50 border border-red-200 text-red-800"
                      : msg.type === "typing"
                      ? "bg-gray-100 text-gray-600"
                      : "bg-gray-100 text-gray-800"
                  }`}
                >
                  {msg.type === "typing" ? (
                    <div className="flex items-center space-x-1">
                      <div className="animate-bounce">●</div>
                      <div className="animate-bounce" style={{ animationDelay: "0.1s" }}>●</div>
                      <div className="animate-bounce" style={{ animationDelay: "0.2s" }}>●</div>
                    </div>
                  ) : (
                    <div className="whitespace-pre-wrap">{msg.content}</div>
                  )}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="border-t bg-gray-50 p-4">
            <div className="flex space-x-3">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                                 disabled={isTyping || !client || !canSendMessage()}
                 placeholder={
                   !canSendMessage()
                     ? "Message limit reached - upgrade to continue"
                     : isTyping 
                     ? "AI is thinking..." 
                     : "Ask me anything about your studies..."
                 }
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:text-gray-500"
              />
              <button
                onClick={handleSend}
                                 disabled={isTyping || !input.trim() || !client || !canSendMessage()}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
              >
                Send
              </button>
            </div>
            
            {/* Usage Info */}
            {userData && (
              <div className="mt-3 text-center">
                <div className="text-xs text-gray-500">
                  {typeof remainingMessages === 'number' ? (
                    <>
                      {remainingMessages} messages remaining today • 
                      <button 
                        onClick={() => navigate('/subscription')}
                        className="text-blue-600 hover:text-blue-800 ml-1 underline"
                      >
                        Upgrade for unlimited
                      </button>
                    </>
                  ) : (
                    "Unlimited messages - Premium plan active"
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
