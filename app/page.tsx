'use client'

import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Loader2, Send, X, MessageCircle, Paperclip, Minimize2 } from 'lucide-react'
import Link from 'next/link'

// Types
interface ChatMessage {
  id: string
  type: 'user' | 'agent'
  content: string
  timestamp: Date
  avatar?: string
  name?: string
}

interface AgentResponse {
  status: 'success' | 'error'
  result: {
    response: string
    action_taken?: string
    data?: Record<string, any>
    suggestions?: string[]
  }
  metadata: {
    agent_name: string
    timestamp: string
  }
}

const AGENT_ID = '695ba3c6457887dd859fafdd'
const KNOWLEDGE_BASE_ID = '695ba3c01fd00875a2eb68b6'

// Inline Chat Header Component
function ChatHeader() {
  return (
    <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-4 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
          <MessageCircle className="h-5 w-5" />
        </div>
        <div>
          <p className="font-semibold text-sm">Customer Support</p>
          <p className="text-xs text-blue-100 flex items-center gap-1">
            <span className="w-2 h-2 bg-green-300 rounded-full"></span> Online
          </p>
        </div>
      </div>
    </div>
  )
}

// Inline Typing Indicator Component
function TypingIndicator() {
  return (
    <div className="flex items-end gap-2 mb-4">
      <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0">
        <MessageCircle className="h-4 w-4 text-gray-600" />
      </div>
      <div className="bg-gray-100 rounded-lg px-4 py-2">
        <div className="flex gap-1">
          <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
          <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></span>
          <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
        </div>
      </div>
    </div>
  )
}

// Inline Quick Reply Chips
function QuickReplyChips({ onSelect }: { onSelect: (text: string) => void }) {
  const chips = ['Pricing', 'Getting Started', 'Account Help', 'Technical Support']

  return (
    <div className="px-4 py-3 border-t bg-gray-50 flex flex-wrap gap-2">
      {chips.map((chip) => (
        <button
          key={chip}
          onClick={() => onSelect(chip)}
          className="px-3 py-1 bg-white border border-blue-200 rounded-full text-xs text-blue-600 hover:bg-blue-50 transition-colors"
        >
          {chip}
        </button>
      ))}
    </div>
  )
}

// Inline Chat Message Component
function ChatMessageComponent({ message }: { message: ChatMessage }) {
  const isUser = message.type === 'user'

  return (
    <div className={`flex gap-3 mb-4 ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && (
        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
          <MessageCircle className="h-4 w-4 text-blue-600" />
        </div>
      )}
      <div
        className={`max-w-xs px-4 py-2 rounded-lg ${
          isUser
            ? 'bg-blue-500 text-white rounded-br-none'
            : 'bg-gray-100 text-gray-900 rounded-bl-none'
        }`}
      >
        <p className="text-sm">{message.content}</p>
        <p className={`text-xs mt-1 ${isUser ? 'text-blue-100' : 'text-gray-500'}`}>
          {message.timestamp.toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit'
          })}
        </p>
      </div>
    </div>
  )
}

// Inline Main Chat Interface
function ChatInterface() {
  const [isOpen, setIsOpen] = useState(true)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [showQuickReplies, setShowQuickReplies] = useState(true)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, isLoading])

  // Load chat history from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('chatHistory')
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        setMessages(parsed.map((m: any) => ({ ...m, timestamp: new Date(m.timestamp) })))
      } catch (e) {
        console.error('Failed to load chat history:', e)
      }
    }
  }, [])

  // Save chat history to localStorage
  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem('chatHistory', JSON.stringify(messages))
    }
  }, [messages])

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return

    // Add user message
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      type: 'user',
      content: text,
      timestamp: new Date()
    }
    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setShowQuickReplies(false)
    setIsLoading(true)

    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agent_id: AGENT_ID,
          message: text,
          session_id: 'chat-session'
        })
      })

      const data = await response.json()

      let responseText = 'I apologize, but I encountered an error processing your request.'

      if (data.success && data.response) {
        if (typeof data.response === 'object' && data.response.result) {
          responseText = data.response.result.response || data.response.result.message || ''
        } else if (typeof data.response === 'string') {
          responseText = data.response
        } else if (data.raw_response) {
          responseText = data.raw_response
        }
      } else if (data.raw_response) {
        responseText = data.raw_response
      }

      const agentMessage: ChatMessage = {
        id: `agent-${Date.now()}`,
        type: 'agent',
        content: responseText || 'Unable to process your request. Please try again.',
        timestamp: new Date(),
        name: 'Support Agent'
      }
      setMessages((prev) => [...prev, agentMessage])
    } catch (error) {
      console.error('Error sending message:', error)
      const errorMessage: ChatMessage = {
        id: `error-${Date.now()}`,
        type: 'agent',
        content: 'Sorry, there was an error connecting to the support system. Please try again.',
        timestamp: new Date(),
        name: 'Support Agent'
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleQuickReply = (text: string) => {
    handleSendMessage(text)
  }

  if (!isOpen) {
    return (
      <div className="fixed bottom-6 right-6 z-40">
        <button
          onClick={() => setIsOpen(true)}
          className="w-14 h-14 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full shadow-lg hover:shadow-xl transform hover:scale-110 transition-all flex items-center justify-center text-white relative"
        >
          <MessageCircle className="h-6 w-6" />
          {messages.length > 0 && (
            <Badge className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center p-0 text-xs">
              {messages.filter((m) => m.type === 'agent').length}
            </Badge>
          )}
        </button>
      </div>
    )
  }

  return (
    <div className="fixed bottom-6 right-6 z-40 w-96 h-[600px] bg-white rounded-lg shadow-2xl flex flex-col">
      <ChatHeader />

      <div className="flex-1 overflow-y-auto p-4 bg-white">
        {messages.length === 0 ? (
          <div className="h-full flex items-center justify-center text-center">
            <div>
              <MessageCircle className="h-12 w-12 text-blue-300 mx-auto mb-3" />
              <p className="text-gray-500 text-sm">Start a conversation with us!</p>
            </div>
          </div>
        ) : (
          <>
            {messages.map((message) => (
              <ChatMessageComponent key={message.id} message={message} />
            ))}
            {isLoading && <TypingIndicator />}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {showQuickReplies && messages.length === 0 && <QuickReplyChips onSelect={handleQuickReply} />}

      <Separator />

      <div className="p-4 bg-gray-50 flex gap-2">
        <Input
          placeholder="Type your question..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSendMessage(input)}
          disabled={isLoading}
          className="flex-1"
        />
        <Button
          onClick={() => handleSendMessage(input)}
          disabled={isLoading || !input.trim()}
          size="sm"
          className="bg-blue-500 hover:bg-blue-600"
        >
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        </Button>
      </div>

      <button
        onClick={() => setIsOpen(false)}
        className="absolute top-4 right-4 p-1 hover:bg-gray-100 rounded transition-colors text-white bg-blue-500/20 hover:bg-blue-500/30"
      >
        <Minimize2 className="h-4 w-4" />
      </button>
    </div>
  )
}

// Main Page
export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b border-blue-100">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
              <MessageCircle className="h-5 w-5 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Support Hub</h1>
          </div>
          <Link href="/admin">
            <Button variant="outline" className="text-blue-600 border-blue-200 hover:bg-blue-50">
              Admin Dashboard
            </Button>
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div>
            <h2 className="text-4xl font-bold text-gray-900 mb-4">We're Here to Help</h2>
            <p className="text-lg text-gray-600 mb-6">
              Have questions? Our support team is available 24/7 to assist you. Chat with us now using the widget in the
              bottom right corner.
            </p>
            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                  <MessageCircle className="h-4 w-4 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Instant Response</h3>
                  <p className="text-sm text-gray-600">Get answers to your questions immediately</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                  <MessageCircle className="h-4 w-4 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Expert Help</h3>
                  <p className="text-sm text-gray-600">Connect with our knowledgeable support team</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                  <MessageCircle className="h-4 w-4 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Always Available</h3>
                  <p className="text-sm text-gray-600">Chat with us anytime, day or night</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Content - Feature Cards */}
          <div className="grid grid-cols-1 gap-4">
            <Card className="border border-blue-100 hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <span className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <MessageCircle className="h-4 w-4 text-blue-600" />
                  </span>
                  Quick Support
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">
                  Use quick reply options or type your own question for personalized assistance.
                </p>
              </CardContent>
            </Card>

            <Card className="border border-blue-100 hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <span className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <MessageCircle className="h-4 w-4 text-blue-600" />
                  </span>
                  Knowledge Base
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">
                  Our AI-powered assistant has access to comprehensive documentation and FAQs.
                </p>
              </CardContent>
            </Card>

            <Card className="border border-blue-100 hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <span className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <MessageCircle className="h-4 w-4 text-blue-600" />
                  </span>
                  Smart Routing
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">
                  Your questions are automatically routed to the right department for faster resolution.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Chat Widget */}
      <ChatInterface />
    </div>
  )
}
