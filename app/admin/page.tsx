'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '@/components/ui/table'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts'
import {
  Loader2,
  MessageCircle,
  TrendingUp,
  Settings,
  Trash2,
  Eye,
  RefreshCw,
  Search,
  ArrowLeft,
  BarChart3,
  PieChart as PieChartIcon
} from 'lucide-react'
import Link from 'next/link'

// Types
interface KnowledgeBaseConfig {
  url: string
  lastUpdated: Date | null
  status: 'idle' | 'loading' | 'success' | 'error'
}

interface Conversation {
  id: string
  userId: string
  startTime: Date
  lastMessage: string
  messageCount: number
  status: 'active' | 'resolved' | 'pending'
  preview: string
}

interface AnalyticsData {
  totalConversations: number
  resolutionRate: number
  avgResponseTime: number
  topTopics: Array<{
    topic: string
    count: number
  }>
}

// Mock data generators
const generateMockConversations = (): Conversation[] => {
  const statuses: Array<'active' | 'resolved' | 'pending'> = ['active', 'resolved', 'pending']
  const topics = [
    'How do I reset my password?',
    'Where is my order?',
    'How do I update my profile?',
    'Billing question about my account',
    'Technical support for the app'
  ]

  return Array.from({ length: 12 }, (_, i) => ({
    id: `conv-${i + 1}`,
    userId: `user-${Math.floor(Math.random() * 100) + 1}`,
    startTime: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000),
    lastMessage: topics[Math.floor(Math.random() * topics.length)],
    messageCount: Math.floor(Math.random() * 20) + 1,
    status: statuses[Math.floor(Math.random() * statuses.length)],
    preview: topics[Math.floor(Math.random() * topics.length)]
  }))
}

const generateMockAnalytics = (): AnalyticsData => {
  return {
    totalConversations: 1250,
    resolutionRate: 92,
    avgResponseTime: 2.5,
    topTopics: [
      { topic: 'Password Reset', count: 245 },
      { topic: 'Order Status', count: 198 },
      { topic: 'Profile Updates', count: 156 },
      { topic: 'Billing Issues', count: 142 },
      { topic: 'Technical Support', count: 128 }
    ]
  }
}

const chartColors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6']

// Sidebar Navigation Component
function AdminSidebar() {
  return (
    <div className="w-64 bg-gray-900 text-white h-screen fixed left-0 top-0 flex flex-col">
      <div className="p-6 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
            <Settings className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-bold text-lg">Admin</h1>
            <p className="text-xs text-gray-400">Support Hub</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-4 py-6">
        <div>
          <p className="text-xs font-semibold text-gray-500 uppercase mb-3">Main</p>
          <Link href="/admin">
            <button className="w-full text-left px-4 py-2 bg-blue-600 text-white rounded-lg mb-2 hover:bg-blue-700 transition-colors">
              Dashboard
            </button>
          </Link>
        </div>
      </nav>

      <div className="p-4 border-t border-gray-800">
        <Link href="/">
          <Button variant="outline" className="w-full text-gray-300 border-gray-700 hover:bg-gray-800">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Chat
          </Button>
        </Link>
      </div>
    </div>
  )
}

// Knowledge Base Management Component
function KnowledgeBaseManagement() {
  const [config, setConfig] = useState<KnowledgeBaseConfig>({
    url: 'https://docs.example.com',
    lastUpdated: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    status: 'idle'
  })

  const handleCrawl = async () => {
    setConfig((prev) => ({ ...prev, status: 'loading' }))
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 2000))
    setConfig((prev) => ({
      ...prev,
      status: 'success',
      lastUpdated: new Date()
    }))
    setTimeout(() => {
      setConfig((prev) => ({ ...prev, status: 'idle' }))
    }, 2000)
  }

  return (
    <Card className="border border-blue-100">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="h-5 w-5 text-blue-600" />
          Knowledge Base Management
        </CardTitle>
        <CardDescription>Configure and manage the support knowledge base</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">Website URL</label>
            <div className="flex gap-2">
              <Input
                value={config.url}
                onChange={(e) => setConfig((prev) => ({ ...prev, url: e.target.value }))}
                placeholder="https://example.com"
                className="flex-1"
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">Enter the URL of your website to crawl documentation</p>
          </div>

          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-sm font-medium text-gray-900">Knowledge Base Status</p>
                <p className="text-xs text-gray-500 mt-1">
                  Last updated: {config.lastUpdated ? config.lastUpdated.toLocaleDateString() : 'Never'}
                </p>
              </div>
              <Badge
                className={
                  config.status === 'loading'
                    ? 'bg-yellow-100 text-yellow-800'
                    : config.status === 'success'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-blue-100 text-blue-800'
                }
              >
                {config.status === 'loading' ? 'Updating...' : config.status === 'success' ? 'Updated' : 'Ready'}
              </Badge>
            </div>

            <Button
              onClick={handleCrawl}
              disabled={config.status === 'loading'}
              className="w-full bg-blue-600 hover:bg-blue-700"
            >
              {config.status === 'loading' ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Crawling...
                </>
              ) : (
                <>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Crawl & Update Knowledge Base
                </>
              )}
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-4 border-t">
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">1,247</p>
              <p className="text-xs text-gray-500">Documents Indexed</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">98.5%</p>
              <p className="text-xs text-gray-500">Relevance Score</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// Analytics Component
function AnalyticsSection() {
  const analytics = generateMockAnalytics()

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border border-blue-100">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
              <MessageCircle className="h-4 w-4 text-blue-600" />
              Total Conversations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-gray-900">{analytics.totalConversations.toLocaleString()}</p>
            <p className="text-xs text-green-600 mt-2 flex items-center gap-1">
              <TrendingUp className="h-3 w-3" />
              +12% from last month
            </p>
          </CardContent>
        </Card>

        <Card className="border border-blue-100">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-green-600" />
              Resolution Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-gray-900">{analytics.resolutionRate}%</p>
            <p className="text-xs text-green-600 mt-2 flex items-center gap-1">
              <TrendingUp className="h-3 w-3" />
              +5% from last month
            </p>
          </CardContent>
        </Card>

        <Card className="border border-blue-100">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-purple-600" />
              Avg Response Time
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-gray-900">{analytics.avgResponseTime}m</p>
            <p className="text-xs text-green-600 mt-2 flex items-center gap-1">
              <TrendingUp className="h-3 w-3" />
              30% faster than last month
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border border-blue-100">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-gray-900 flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-blue-600" />
              Top Support Topics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analytics.topTopics}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="topic" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px'
                  }}
                />
                <Bar dataKey="count" fill="#3b82f6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border border-blue-100">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-gray-900 flex items-center gap-2">
              <PieChartIcon className="h-4 w-4 text-purple-600" />
              Conversation Status Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={[
                    { name: 'Resolved', value: 920 },
                    { name: 'Pending', value: 220 },
                    { name: 'Active', value: 110 }
                  ]}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  <Cell fill="#10b981" />
                  <Cell fill="#f59e0b" />
                  <Cell fill="#3b82f6" />
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// Chat History Table Component
function ChatHistoryTable() {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'resolved' | 'pending'>('all')

  useEffect(() => {
    setConversations(generateMockConversations())
  }, [])

  const filteredConversations = conversations.filter((conv) => {
    const matchesSearch =
      conv.userId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      conv.preview.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = filterStatus === 'all' || conv.status === filterStatus
    return matchesSearch && matchesStatus
  })

  const handleDelete = (id: string) => {
    setConversations((prev) => prev.filter((conv) => conv.id !== id))
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'resolved':
        return 'bg-green-100 text-green-800'
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'
      case 'active':
        return 'bg-blue-100 text-blue-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <Card className="border border-blue-100">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageCircle className="h-5 w-5 text-blue-600" />
          Chat History
        </CardTitle>
        <CardDescription>View and manage all customer conversations</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4 mb-4">
          <div className="flex gap-2 flex-wrap">
            <div className="flex-1 min-w-64">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search by user or message..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2">
              {(['all', 'active', 'resolved', 'pending'] as const).map((status) => (
                <Button
                  key={status}
                  onClick={() => setFilterStatus(status)}
                  variant={filterStatus === status ? 'default' : 'outline'}
                  size="sm"
                  className={filterStatus === status ? 'bg-blue-600 hover:bg-blue-700' : ''}
                >
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </Button>
              ))}
            </div>
          </div>
        </div>

        <div className="border rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50 border-b">
                <TableHead className="font-semibold text-gray-900">User ID</TableHead>
                <TableHead className="font-semibold text-gray-900">Preview</TableHead>
                <TableHead className="font-semibold text-gray-900">Messages</TableHead>
                <TableHead className="font-semibold text-gray-900">Status</TableHead>
                <TableHead className="font-semibold text-gray-900">Date</TableHead>
                <TableHead className="font-semibold text-gray-900">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredConversations.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                    No conversations found
                  </TableCell>
                </TableRow>
              ) : (
                filteredConversations.map((conv) => (
                  <TableRow key={conv.id} className="border-b hover:bg-gray-50">
                    <TableCell className="font-medium text-gray-900">{conv.userId}</TableCell>
                    <TableCell className="text-sm text-gray-600 max-w-xs truncate">{conv.preview}</TableCell>
                    <TableCell className="text-sm text-gray-600">{conv.messageCount}</TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(conv.status)}>{conv.status}</Badge>
                    </TableCell>
                    <TableCell className="text-sm text-gray-600">
                      {conv.startTime.toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                          onClick={() => handleDelete(conv.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}

// Main Admin Page
export default function AdminPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <AdminSidebar />

      <div className="ml-64">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
          <div className="px-8 py-6">
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-sm text-gray-600 mt-1">Welcome to the Support Hub Admin Dashboard</p>
          </div>
        </div>

        {/* Main Content */}
        <div className="p-8">
          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className="bg-white border border-gray-200">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="knowledge-base">Knowledge Base</TabsTrigger>
              <TabsTrigger value="history">Chat History</TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-6">
              <AnalyticsSection />
            </TabsContent>

            {/* Knowledge Base Tab */}
            <TabsContent value="knowledge-base">
              <KnowledgeBaseManagement />
            </TabsContent>

            {/* Chat History Tab */}
            <TabsContent value="history">
              <ChatHistoryTable />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}
