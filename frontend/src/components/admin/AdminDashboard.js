import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useLocalStorage } from '../../contexts/LocalStorageContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Label } from '../ui/label';
import { useToast } from '../../hooks/use-toast';
import IssueMap from './components/IssueMap';
import Analytics from './Analytics';
import IssueVerification from './IssueVerification';
import { 
  Shield, 
  LogOut, 
  User, 
  MapPin, 
  Clock, 
  AlertCircle,
  CheckCircle,
  Users,
  HardHat,
  TrendingUp,
  Calendar,
  UserCheck,
  Eye,
  Camera,
  ThumbsUp,
  ThumbsDown
} from 'lucide-react';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const { 
    issues, 
    taskAssignments, 
    workers, 
    departments, 
    citizens,
    updateTaskAssignments 
  } = useLocalStorage();
  const { toast } = useToast();
  
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [showPhotoModal, setShowPhotoModal] = useState(null);

  const handleLogout = () => {
    logout();
  };

  const assignWorkerToIssue = (issueId, workerId) => {
    const assignmentId = `assignment_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const newAssignment = {
      assignment_id: assignmentId,
      issue_id: issueId,
      worker_id: workerId,
      assigned_by: user.id,
      assigned_at: new Date().toISOString(),
      status: 'pending'
    };

    const updatedAssignments = [...taskAssignments, newAssignment];
    updateTaskAssignments(updatedAssignments);

    // Update issue status to assigned
    const updatedIssues = issues.map(issue => 
      issue.issue_id === issueId 
        ? { ...issue, status: 'assigned' }
        : issue
    );
    
    // Update localStorage directly for issues
    localStorage.setItem('issues', JSON.stringify(updatedIssues));

    toast({
      title: "Worker Assigned",
      description: "The issue has been assigned to a worker.",
    });

    setSelectedIssue(null);
  };

  const handleApproveCompletion = (taskId, issueId) => {
    // Update task status to completed
    const updatedTasks = taskAssignments.map(task => 
      task.assignment_id === taskId 
        ? { ...task, status: 'completed', approved_at: new Date().toISOString(), approved_by: user.id }
        : task
    );
    updateTaskAssignments(updatedTasks);

    // Update issue status to resolved
    const updatedIssues = issues.map(issue => 
      issue.issue_id === issueId 
        ? { ...issue, status: 'resolved', resolved_at: new Date().toISOString() }
        : issue
    );
    localStorage.setItem('issues', JSON.stringify(updatedIssues));

    toast({
      title: "Completion Approved",
      description: "The task completion has been approved and issue marked as resolved.",
    });
  };

  const handleRejectCompletion = (taskId, issueId) => {
    // Revert task status back to in_progress
    const updatedTasks = taskAssignments.map(task => 
      task.assignment_id === taskId 
        ? { 
            ...task, 
            status: 'in_progress', 
            completion_photo: null, 
            rejected_at: new Date().toISOString(),
            rejected_by: user.id
          }
        : task
    );
    updateTaskAssignments(updatedTasks);

    // Update issue status back to in_progress
    const updatedIssues = issues.map(issue => 
      issue.issue_id === issueId 
        ? { ...issue, status: 'in_progress' }
        : issue
    );
    localStorage.setItem('issues', JSON.stringify(updatedIssues));

    toast({
      title: "Completion Rejected",
      description: "The task has been sent back to the worker for proper completion.",
      variant: "destructive"
    });
  };

  // Statistics
  const totalIssues = issues.length;
  const reportedIssues = issues.filter(issue => issue.status === 'reported').length;
  const inProgressIssues = issues.filter(issue => ['assigned', 'in_progress'].includes(issue.status)).length;
  const resolvedIssues = issues.filter(issue => issue.status === 'resolved').length;

  // Get unassigned issues
  const unassignedIssues = issues.filter(issue => 
    issue.status === 'reported' && 
    !taskAssignments.some(task => task.issue_id === issue.issue_id)
  );

  // Get issues by status
  const issuesByStatus = {
    reported: issues.filter(i => i.status === 'reported'),
    assigned: issues.filter(i => i.status === 'assigned'),
    in_progress: issues.filter(i => i.status === 'in_progress'),
    resolved: issues.filter(i => i.status === 'resolved'),
    closed: issues.filter(i => i.status === 'closed')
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

  const getDepartmentName = (departmentId) => {
    const dept = departments.find(d => d.department_id === departmentId);
    return dept ? dept.department_name : 'Unknown';
  };

  const getWorkerName = (workerId) => {
    const worker = workers.find(w => w.worker_id === workerId);
    return worker ? worker.name : 'Unknown';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Shield className="w-8 h-8 text-red-600 mr-3" />
              <div>
                <h1 className="text-xl font-semibold text-gray-900">Admin Portal</h1>
                <p className="text-sm text-gray-500">System Administration</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center text-sm text-gray-600">
                <User className="w-4 h-4 mr-2" />
                {user.name}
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
          <TabsList className="grid w-full grid-cols-5 mb-8">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="issues" className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              Issues
            </TabsTrigger>
            <TabsTrigger value="verification" className="flex items-center gap-2">
              <Eye className="w-4 h-4" />
              Verification
            </TabsTrigger>
            <TabsTrigger value="map" className="flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              Map View
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Analytics
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Issues</CardTitle>
                  <AlertCircle className="h-4 w-4 text-blue-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{totalIssues}</div>
                  <p className="text-xs text-muted-foreground">All reported issues</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Pending</CardTitle>
                  <Clock className="h-4 w-4 text-orange-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{reportedIssues}</div>
                  <p className="text-xs text-muted-foreground">Awaiting assignment</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">In Progress</CardTitle>
                  <HardHat className="h-4 w-4 text-blue-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{inProgressIssues}</div>
                  <p className="text-xs text-muted-foreground">Being worked on</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Resolved</CardTitle>
                  <CheckCircle className="h-4 w-4 text-green-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{resolvedIssues}</div>
                  <p className="text-xs text-muted-foreground">Successfully completed</p>
                </CardContent>
              </Card>
            </div>

            {/* System Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>System Statistics</CardTitle>
                  <CardDescription>Current system metrics</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center text-sm">
                      <Users className="w-4 h-4 mr-2 text-blue-500" />
                      Total Citizens
                    </span>
                    <Badge variant="secondary">{citizens.length}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center text-sm">
                      <HardHat className="w-4 h-4 mr-2 text-orange-500" />
                      Active Workers
                    </span>
                    <Badge variant="secondary">{workers.length}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center text-sm">
                      <Shield className="w-4 h-4 mr-2 text-red-500" />
                      Departments
                    </span>
                    <Badge variant="secondary">{departments.length}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center text-sm">
                      <UserCheck className="w-4 h-4 mr-2 text-green-500" />
                      Task Assignments
                    </span>
                    <Badge variant="secondary">{taskAssignments.length}</Badge>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Unassigned Issues</CardTitle>
                  <CardDescription>Issues that need worker assignment</CardDescription>
                </CardHeader>
                <CardContent>
                  {unassignedIssues.length === 0 ? (
                    <div className="text-center py-4">
                      <CheckCircle className="w-8 h-8 text-green-500 mx-auto mb-2" />
                      <p className="text-sm text-gray-600">All issues are assigned!</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {unassignedIssues.slice(0, 3).map((issue) => (
                        <div key={issue.issue_id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex-1">
                            <h4 className="text-sm font-medium">{issue.title}</h4>
                            <p className="text-xs text-gray-500">{issue.priority} priority</p>
                          </div>
                          <Button 
                            size="sm"
                            onClick={() => setSelectedIssue(issue)}
                            className="bg-blue-600 hover:bg-blue-700"
                          >
                            Assign
                          </Button>
                        </div>
                      ))}
                      {unassignedIssues.length > 3 && (
                        <p className="text-xs text-gray-500 text-center">
                          +{unassignedIssues.length - 3} more unassigned issues
                        </p>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="issues">
            <Card>
              <CardHeader>
                <CardTitle>All Issues</CardTitle>
                <CardDescription>Manage and track all reported issues</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {issues.length === 0 ? (
                    <div className="text-center py-8">
                      <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No issues reported</h3>
                      <p className="text-gray-500">Issues will appear here when citizens report them.</p>
                    </div>
                  ) : (
                    issues.map((issue) => {
                      const assignment = taskAssignments.find(task => task.issue_id === issue.issue_id);
                      const assignedWorker = assignment ? workers.find(w => w.worker_id === assignment.worker_id) : null;
                      
                      return (
                        <div key={issue.issue_id} className="border rounded-lg p-6 space-y-4">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h3 className="text-lg font-medium text-gray-900">{issue.title}</h3>
                              <p className="text-gray-600 mt-2">{issue.description}</p>
                            </div>
                            <div className="flex space-x-2">
                              <Badge className={`${getPriorityColor(issue.priority)} text-xs`}>
                                {issue.priority}
                              </Badge>
                              <Badge className={`${getStatusColor(issue.status)} text-white text-xs`}>
                                {issue.status.replace('_', ' ')}
                              </Badge>
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-500">
                            <div className="flex items-center">
                              <MapPin className="w-4 h-4 mr-1" />
                              {issue.location ? `${issue.location.lat.toFixed(4)}, ${issue.location.lng.toFixed(4)}` : 'Location not available'}
                            </div>
                            <div className="flex items-center">
                              <Clock className="w-4 h-4 mr-1" />
                              {new Date(issue.created_at).toLocaleDateString()}
                            </div>
                            <div className="flex items-center">
                              <Users className="w-4 h-4 mr-1" />
                              {issue.report_count} report(s)
                            </div>
                          </div>

                          {/* Issue Photo */}
                          {issue.photo_url && (
                            <div className="bg-gray-50 p-3 rounded-lg">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center text-sm text-gray-600">
                                  <Camera className="w-4 h-4 mr-2" />
                                  Issue documentation photo available
                                </div>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setShowPhotoModal(issue.photo_url)}
                                  className="text-xs"
                                >
                                  <Eye className="w-4 h-4 mr-1" />
                                  View Photo
                                </Button>
                              </div>
                            </div>
                          )}

                          {assignedWorker && (
                            <div className="bg-blue-50 p-3 rounded-lg">
                              <p className="text-sm text-blue-800">
                                <UserCheck className="w-4 h-4 inline mr-1" />
                                Assigned to: <strong>{assignedWorker.name}</strong> 
                                ({getDepartmentName(assignedWorker.department_id)})
                              </p>
                            </div>
                          )}

                          {issue.status === 'reported' && !assignment && (
                            <Button 
                              onClick={() => setSelectedIssue(issue)}
                              className="bg-blue-600 hover:bg-blue-700"
                            >
                              <UserCheck className="w-4 h-4 mr-2" />
                              Assign Worker
                            </Button>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="verification">
            <IssueVerification />
          </TabsContent>

          <TabsContent value="map">
            <Card>
              <CardHeader>
                <CardTitle>Issue Map</CardTitle>
                <CardDescription>Geographic view of all reported issues</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <IssueMap issues={issues} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics">
            <Analytics />
          </TabsContent>
        </Tabs>

        {/* Assignment Modal */}
        {selectedIssue && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <Card className="w-full max-w-md">
              <CardHeader>
                <CardTitle>Assign Worker</CardTitle>
                <CardDescription>Assign a worker to: {selectedIssue.title}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Select Worker</label>
                  <Select onValueChange={(workerId) => assignWorkerToIssue(selectedIssue.issue_id, workerId)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a worker" />
                    </SelectTrigger>
                    <SelectContent>
                      {workers.map((worker) => (
                        <SelectItem key={worker.worker_id} value={worker.worker_id}>
                          {worker.name} - {getDepartmentName(worker.department_id)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex space-x-2">
                  <Button 
                    variant="outline" 
                    onClick={() => setSelectedIssue(null)}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Photo Modal */}
        {showPhotoModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onClick={() => setShowPhotoModal(null)}>
            <div className="bg-white rounded-lg p-4 max-w-3xl max-h-[90vh] overflow-auto">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">Issue Documentation Photo</h3>
                <Button variant="outline" size="sm" onClick={() => setShowPhotoModal(null)}>
                  ✕
                </Button>
              </div>
              <img
                src={showPhotoModal}
                alt="Issue documentation"
                className="max-w-full max-h-[70vh] object-contain mx-auto rounded-lg"
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;