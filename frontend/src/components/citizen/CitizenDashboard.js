import React, { useState } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useLocalStorage } from '../../contexts/LocalStorageContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Label } from '../ui/label';
import { useToast } from '../../hooks/use-toast';
import { 
  Plus, 
  MapPin, 
  Clock, 
  AlertCircle, 
  CheckCircle, 
  Camera,
  LogOut,
  User,
  Home,
  List
} from 'lucide-react';

const CitizenDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { issues, addIssue } = useLocalStorage();
  const { toast } = useToast();
  
  const [activeTab, setActiveTab] = useState('dashboard');
  const [reportForm, setReportForm] = useState({
    title: '',
    description: '',
    priority: 'medium',
    location: null
  });
  const [isReporting, setIsReporting] = useState(false);

  // Get user's reported issues
  const userIssues = issues.filter(issue => 
    issue.reported_by.includes(user.id)
  );

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setReportForm({
            ...reportForm,
            location: {
              lat: position.coords.latitude,
              lng: position.coords.longitude
            }
          });
          toast({
            title: "Location captured",
            description: "Your current location has been added to the report.",
          });
        },
        (error) => {
          toast({
            title: "Location Error",
            description: "Unable to get your location. Please try again.",
            variant: "destructive"
          });
        }
      );
    } else {
      toast({
        title: "Location Not Supported",
        description: "Geolocation is not supported by this browser.",
        variant: "destructive"
      });
    }
  };

  const handleReportSubmit = (e) => {
    e.preventDefault();
    setIsReporting(true);

    if (!reportForm.location) {
      toast({
        title: "Location Required",
        description: "Please capture your location before submitting.",
        variant: "destructive"
      });
      setIsReporting(false);
      return;
    }

    const newIssue = {
      title: reportForm.title,
      description: reportForm.description,
      location: reportForm.location,
      status: 'reported',
      priority: reportForm.priority,
      report_count: 1,
      reported_by: [user.id]
    };

    addIssue(newIssue);

    toast({
      title: "Issue Reported Successfully",
      description: "Your issue has been submitted and will be reviewed by the authorities.",
    });

    setReportForm({
      title: '',
      description: '',
      priority: 'medium',
      location: null
    });
    setActiveTab('my-issues');
    setIsReporting(false);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'reported': return 'bg-gray-500';
      case 'assigned': return 'bg-yellow-500';
      case 'in_progress': return 'bg-blue-500';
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

  return (
    <div className="min-h-screen bg-gray-50">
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
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Reports</CardTitle>
                  <AlertCircle className="h-4 w-4 text-orange-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{userIssues.length}</div>
                  <p className="text-xs text-muted-foreground">Issues reported by you</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Resolved</CardTitle>
                  <CheckCircle className="h-4 w-4 text-green-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {userIssues.filter(issue => issue.status === 'resolved').length}
                  </div>
                  <p className="text-xs text-muted-foreground">Successfully resolved</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">In Progress</CardTitle>
                  <Clock className="h-4 w-4 text-blue-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {userIssues.filter(issue => 
                      ['assigned', 'in_progress'].includes(issue.status)
                    ).length}
                  </div>
                  <p className="text-xs text-muted-foreground">Being worked on</p>
                </CardContent>
              </Card>
            </div>

            {/* Recent Issues */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Issues</CardTitle>
                <CardDescription>Your recently reported issues</CardDescription>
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
                    {userIssues.slice(0, 3).map((issue) => (
                      <div key={issue.issue_id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900">{issue.title}</h4>
                          <p className="text-sm text-gray-500 mt-1">{issue.description}</p>
                          <div className="flex items-center mt-2 space-x-4">
                            <Badge className={`text-xs ${getPriorityColor(issue.priority)}`}>
                              {issue.priority}
                            </Badge>
                            <span className="text-xs text-gray-500 flex items-center">
                              <MapPin className="w-3 h-3 mr-1" />
                              {issue.location.lat.toFixed(4)}, {issue.location.lng.toFixed(4)}
                            </span>
                          </div>
                        </div>
                        <Badge className={`${getStatusColor(issue.status)} text-white`}>
                          {issue.status.replace('_', ' ')}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="report-issue">
            <Card>
              <CardHeader>
                <CardTitle>Report New Issue</CardTitle>
                <CardDescription>Help improve your community by reporting issues</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleReportSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="title">Issue Title</Label>
                    <Input
                      id="title"
                      placeholder="Brief description of the issue"
                      value={reportForm.title}
                      onChange={(e) => setReportForm({...reportForm, title: e.target.value})}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Detailed Description</Label>
                    <Textarea
                      id="description"
                      placeholder="Provide detailed information about the issue"
                      value={reportForm.description}
                      onChange={(e) => setReportForm({...reportForm, description: e.target.value})}
                      required
                      rows={4}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="priority">Priority Level</Label>
                    <select
                      id="priority"
                      value={reportForm.priority}
                      onChange={(e) => setReportForm({...reportForm, priority: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="critical">Critical</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label>Location</Label>
                    <div className="flex items-center space-x-4">
                      <Button 
                        type="button"
                        variant="outline"
                        onClick={getCurrentLocation}
                        className="flex items-center"
                      >
                        <MapPin className="w-4 h-4 mr-2" />
                        Capture Current Location
                      </Button>
                      {reportForm.location && (
                        <span className="text-sm text-green-600 flex items-center">
                          <CheckCircle className="w-4 h-4 mr-1" />
                          Location captured
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Photo (Optional)</Label>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                      <Camera className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-500">Photo upload simulated for prototype</p>
                      <p className="text-xs text-gray-400">In production, this would upload to cloud storage</p>
                    </div>
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full bg-blue-600 hover:bg-blue-700"
                    disabled={isReporting}
                  >
                    {isReporting ? (
                      <>
                        <Clock className="w-4 h-4 mr-2 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4 mr-2" />
                        Submit Issue Report
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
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
                      <div key={issue.issue_id} className="border rounded-lg p-6 space-y-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className="text-lg font-medium text-gray-900">{issue.title}</h3>
                            <p className="text-gray-600 mt-2">{issue.description}</p>
                          </div>
                          <Badge className={`${getStatusColor(issue.status)} text-white ml-4`}>
                            {issue.status.replace('_', ' ')}
                          </Badge>
                        </div>
                        
                        <div className="flex items-center space-x-6 text-sm text-gray-500">
                          <div className="flex items-center">
                            <MapPin className="w-4 h-4 mr-1" />
                            {issue.location.lat.toFixed(4)}, {issue.location.lng.toFixed(4)}
                          </div>
                          <Badge className={`${getPriorityColor(issue.priority)} text-xs`}>
                            {issue.priority} priority
                          </Badge>
                          <div className="flex items-center">
                            <Clock className="w-4 h-4 mr-1" />
                            {new Date(issue.created_at).toLocaleDateString()}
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