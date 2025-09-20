import React, { useState } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useLocalStorage } from '../../contexts/LocalStorageContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { useToast } from '../../hooks/use-toast';
import ReportIssue from './ReportIssue';
import StatusNotification from '../common/StatusNotification';
import { 
  Plus, 
  MapPin, 
  Clock, 
  AlertCircle, 
  CheckCircle, 
  LogOut,
  User,
  Home,
  List,
  Bell,
  TrendingUp
} from 'lucide-react';

const CitizenDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { issues } = useLocalStorage();
  const { toast } = useToast();
  
  const [activeTab, setActiveTab] = useState('dashboard');

  // Get user's reported issues
  const userIssues = issues.filter(issue => 
    issue.reported_by.includes(user.id)
  );

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleIssueSubmitted = () => {
    setActiveTab('my-issues');
    toast({
      title: "Issue Submitted Successfully",
      description: "You'll receive notifications about status updates.",
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'reported': return 'bg-gray-500';
      case 'assigned': return 'bg-yellow-500';
      case 'in_progress': return 'bg-blue-500';
      case 'pending_review': return 'bg-purple-500';
      case 'resolved': return 'bg-green-500';
      case 'closed': return 'bg-gray-700';
      default: return 'bg-gray-500';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'low': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'critical': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryIcon = (category) => {
    const icons = {
      'road_damage': '🛣️',
      'garbage': '🗑️',
      'streetlight': '💡',
      'water_supply': '💧',
      'public_safety': '🚨',
      'parks': '🌳',
      'other': '📝'
    };
    return icons[category] || '📝';
  };

  // Calculate statistics
  const stats = {
    total: userIssues.length,
    resolved: userIssues.filter(issue => issue.status === 'resolved').length,
    inProgress: userIssues.filter(issue => ['assigned', 'in_progress'].includes(issue.status)).length,
    reported: userIssues.filter(issue => issue.status === 'reported').length
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Status Notifications */}
      <StatusNotification />

      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Home className="w-8 h-8 text-blue-600 mr-3" />
              <div>
                <h1 className="text-xl font-semibold text-gray-900">Citizen Portal</h1>
                <p className="text-sm text-gray-500">Welcome, {user.name}</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center text-sm text-gray-600">
                <User className="w-4 h-4 mr-2" />
                {user.email}
              </div>
              <Button 
                variant="ghost" 
                onClick={handleLogout}
                className="text-gray-500 hover:text-red-600"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3 mb-8">
            <TabsTrigger value="dashboard" className="flex items-center gap-2">
              <Home className="w-4 h-4" />
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="report-issue" className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Report Issue
            </TabsTrigger>
            <TabsTrigger value="my-issues" className="flex items-center gap-2">
              <List className="w-4 h-4" />
              My Issues
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Reports</CardTitle>
                  <AlertCircle className="h-4 w-4 text-blue-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.total}</div>
                  <p className="text-xs text-muted-foreground">Issues reported by you</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Resolved</CardTitle>
                  <CheckCircle className="h-4 w-4 text-green-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.resolved}</div>
                  <p className="text-xs text-muted-foreground">Successfully resolved</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">In Progress</CardTitle>
                  <Clock className="h-4 w-4 text-blue-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.inProgress}</div>
                  <p className="text-xs text-muted-foreground">Being worked on</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Pending</CardTitle>
                  <Clock className="h-4 w-4 text-orange-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.reported}</div>
                  <p className="text-xs text-muted-foreground">Awaiting assignment</p>
                </CardContent>
              </Card>
            </div>

            {/* Recent Issues */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Issues</CardTitle>
                <CardDescription>Your recently reported issues and their status</CardDescription>
              </CardHeader>
              <CardContent>
                {userIssues.length === 0 ? (
                  <div className="text-center py-8">
                    <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No issues reported</h3>
                    <p className="text-gray-500 mb-4">Start by reporting your first issue to help improve your community.</p>
                    <Button 
                      onClick={() => setActiveTab('report-issue')}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Report First Issue
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {userIssues.slice(0, 5).map((issue) => (
                      <div key={issue.issue_id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                        <div className="flex items-center space-x-4 flex-1">
                          <div className="text-2xl">
                            {getCategoryIcon(issue.category || issue.ai_predicted_category)}
                          </div>
                          <div className="flex-1">
                            <h4 className="font-medium text-gray-900">{issue.title}</h4>
                            <p className="text-sm text-gray-500 mt-1">{issue.description}</p>
                            <div className="flex items-center mt-2 space-x-4">
                              <Badge className={`text-xs ${getPriorityColor(issue.priority)}`}>
                                {issue.priority}
                              </Badge>
                              <span className="text-xs text-gray-500 flex items-center">
                                <MapPin className="w-3 h-3 mr-1" />
                                {issue.location ? `${issue.location.lat.toFixed(4)}, ${issue.location.lng.toFixed(4)}` : 'Location not available'}
                              </span>
                              <span className="text-xs text-gray-500 flex items-center">
                                <Clock className="w-3 h-3 mr-1" />
                                {new Date(issue.created_at).toLocaleDateString()}
                              </span>
                              {issue.report_count > 1 && (
                                <Badge variant="secondary" className="text-xs">
                                  {issue.report_count} reports
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                        <Badge className={`${getStatusColor(issue.status)} text-white`}>
                          {issue.status.replace('_', ' ')}
                        </Badge>
                      </div>
                    ))}
                    {userIssues.length > 5 && (
                      <div className="text-center pt-4">
                        <Button 
                          variant="outline" 
                          onClick={() => setActiveTab('my-issues')}
                        >
                          View All {userIssues.length} Issues
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Community Impact */}
            {userIssues.length > 0 && (
              <Card className="bg-gradient-to-r from-blue-50 to-green-50 border-blue-200">
                <CardHeader>
                  <CardTitle className="flex items-center text-blue-900">
                    <TrendingUp className="w-5 h-5 mr-2" />
                    Your Community Impact
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-blue-800">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold">{stats.total}</div>
                      <p className="text-sm">Issues Reported</p>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold">{stats.resolved}</div>
                      <p className="text-sm">Problems Solved</p>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold">
                        {userIssues.reduce((sum, issue) => sum + issue.report_count, 0)}
                      </div>
                      <p className="text-sm">Total Reports</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="report-issue">
            <ReportIssue onIssueSubmitted={handleIssueSubmitted} />
          </TabsContent>

          <TabsContent value="my-issues">
            <Card>
              <CardHeader>
                <CardTitle>My Reported Issues</CardTitle>
                <CardDescription>Track the status of all your reported issues</CardDescription>
              </CardHeader>
              <CardContent>
                {userIssues.length === 0 ? (
                  <div className="text-center py-8">
                    <List className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No issues reported yet</h3>
                    <p className="text-gray-500 mb-4">Start by reporting your first issue.</p>
                    <Button 
                      onClick={() => setActiveTab('report-issue')}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Report Issue
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {userIssues.map((issue) => (
                      <div key={issue.issue_id} className="border rounded-lg p-6 space-y-4 hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between">
                          <div className="flex items-start space-x-3 flex-1">
                            <div className="text-2xl">
                              {getCategoryIcon(issue.category || issue.ai_predicted_category)}
                            </div>
                            <div className="flex-1">
                              <h3 className="text-lg font-medium text-gray-900">{issue.title}</h3>
                              <p className="text-gray-600 mt-2">{issue.description}</p>
                              
                              {/* Category and AI Prediction */}
                              {issue.ai_predicted_category && (
                                <div className="mt-2">
                                  <Badge variant="outline" className="text-xs">
                                    AI Category: {issue.ai_predicted_category.replace('_', ' ')}
                                  </Badge>
                                </div>
                              )}
                            </div>
                          </div>
                          <Badge className={`${getStatusColor(issue.status)} text-white ml-4`}>
                            {issue.status.replace('_', ' ')}
                          </Badge>
                        </div>
                        
                        <div className="flex items-center flex-wrap gap-6 text-sm text-gray-500">
                          <div className="flex items-center">
                            <MapPin className="w-4 h-4 mr-1" />
                            {issue.location ? `${issue.location.lat.toFixed(4)}, ${issue.location.lng.toFixed(4)}` : 'Location not available'}
                          </div>
                          <Badge className={`${getPriorityColor(issue.priority)} text-xs`}>
                            {issue.priority} priority
                          </Badge>
                          <div className="flex items-center">
                            <Clock className="w-4 h-4 mr-1" />
                            {new Date(issue.created_at).toLocaleDateString()}
                          </div>
                          {issue.report_count > 1 && (
                            <Badge className="bg-blue-100 text-blue-800 text-xs">
                              {issue.report_count} reports
                            </Badge>
                          )}
                          {issue.resolved_at && (
                            <div className="flex items-center text-green-600">
                              <CheckCircle className="w-4 h-4 mr-1" />
                              Resolved: {new Date(issue.resolved_at).toLocaleDateString()}
                            </div>
                          )}
                        </div>

                        {/* Photo */}
                        {issue.photo_url && (
                          <div className="bg-gray-50 p-3 rounded-lg">
                            <p className="text-sm text-gray-600">📸 Photo evidence attached</p>
                            <p className="text-xs text-gray-500">{issue.photo_url}</p>
                          </div>
                        )}

                        {/* Status Timeline */}
                        <div className="bg-gray-50 p-4 rounded-lg">
                          <h4 className="text-sm font-medium text-gray-700 mb-2">Status Timeline</h4>
                          <div className="space-y-1 text-xs text-gray-600">
                            <div className="flex items-center">
                              <div className="w-2 h-2 bg-gray-400 rounded-full mr-2"></div>
                              Reported: {new Date(issue.created_at).toLocaleString()}
                            </div>
                            {issue.status !== 'reported' && (
                              <div className="flex items-center">
                                <div className="w-2 h-2 bg-yellow-400 rounded-full mr-2"></div>
                                Status updated to: {issue.status.replace('_', ' ')}
                              </div>
                            )}
                            {issue.resolved_at && (
                              <div className="flex items-center">
                                <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
                                Resolved: {new Date(issue.resolved_at).toLocaleString()}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default CitizenDashboard;