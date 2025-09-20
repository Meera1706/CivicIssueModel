import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useLocalStorage } from '../../contexts/LocalStorageContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { useToast } from '../../hooks/use-toast';
import { 
  HardHat, 
  LogOut, 
  User, 
  CheckCircle, 
  Clock, 
  AlertCircle,
  MapPin,
  Play,
  CheckSquare,
  Camera
} from 'lucide-react';

const WorkerDashboard = () => {
  const { user, logout } = useAuth();
  const { issues, taskAssignments, updateTaskAssignments, updateIssues, departments } = useLocalStorage();
  const { toast } = useToast();
  
  const [activeTab, setActiveTab] = useState('tasks');

  // Get worker's department
  const workerDepartment = departments.find(dept => dept.department_id === user.department_id);

  // Get assigned tasks for this worker
  const workerTasks = taskAssignments.filter(task => task.worker_id === user.id);
  
  // Get issues assigned to this worker
  const assignedIssues = issues.filter(issue => 
    workerTasks.some(task => task.issue_id === issue.issue_id)
  );

  const handleLogout = () => {
    logout();
  };

  const handleAcceptTask = (taskId) => {
    const updatedTasks = taskAssignments.map(task => 
      task.assignment_id === taskId 
        ? { ...task, status: 'accepted' }
        : task
    );
    updateTaskAssignments(updatedTasks);
    
    toast({
      title: "Task Accepted",
      description: "You have accepted this task assignment.",
    });
  };

  const handleStartWork = (issueId) => {
    // Update issue status to in_progress
    const updatedIssues = issues.map(issue => 
      issue.issue_id === issueId 
        ? { ...issue, status: 'in_progress' }
        : issue
    );
    updateIssues(updatedIssues);
    
    toast({
      title: "Work Started",
      description: "Issue status updated to 'In Progress'.",
    });
  };

  const handleCompleteTask = (taskId, issueId) => {
    // Update task status to completed
    const updatedTasks = taskAssignments.map(task => 
      task.assignment_id === taskId 
        ? { ...task, status: 'completed' }
        : task
    );
    updateTaskAssignments(updatedTasks);

    // Update issue status to resolved
    const updatedIssues = issues.map(issue => 
      issue.issue_id === issueId 
        ? { ...issue, status: 'resolved', resolved_at: new Date().toISOString() }
        : issue
    );
    updateIssues(updatedIssues);
    
    toast({
      title: "Task Completed",
      description: "Task marked as completed and issue resolved.",
    });
  };

  const getTaskStatus = (issueId) => {
    const task = workerTasks.find(task => task.issue_id === issueId);
    return task ? task.status : 'pending';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-gray-500';
      case 'accepted': return 'bg-blue-500';
      case 'completed': return 'bg-green-500';
      case 'in_progress': return 'bg-orange-500';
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

  const pendingTasks = assignedIssues.filter(issue => getTaskStatus(issue.issue_id) === 'pending');
  const activeTasks = assignedIssues.filter(issue => 
    ['accepted', 'in_progress'].includes(getTaskStatus(issue.issue_id)) || 
    issue.status === 'in_progress'
  );
  const completedTasks = assignedIssues.filter(issue => getTaskStatus(issue.issue_id) === 'completed');

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <HardHat className="w-8 h-8 text-orange-600 mr-3" />
              <div>
                <h1 className="text-xl font-semibold text-gray-900">Worker Portal</h1>
                <p className="text-sm text-gray-500">
                  {user.name} - {workerDepartment?.department_name}
                </p>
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
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Tasks</CardTitle>
              <Clock className="h-4 w-4 text-gray-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{pendingTasks.length}</div>
              <p className="text-xs text-muted-foreground">Awaiting acceptance</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Tasks</CardTitle>
              <AlertCircle className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activeTasks.length}</div>
              <p className="text-xs text-muted-foreground">In progress</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completed</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{completedTasks.length}</div>
              <p className="text-xs text-muted-foreground">Tasks finished</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Department</CardTitle>
              <HardHat className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-sm font-bold">{workerDepartment?.department_name}</div>
              <p className="text-xs text-muted-foreground">{workerDepartment?.description}</p>
            </CardContent>
          </Card>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3 mb-8">
            <TabsTrigger value="tasks" className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              Assigned Tasks
            </TabsTrigger>
            <TabsTrigger value="active" className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              Active Work
            </TabsTrigger>
            <TabsTrigger value="completed" className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4" />
              Completed
            </TabsTrigger>
          </TabsList>

          <TabsContent value="tasks">
            <Card>
              <CardHeader>
                <CardTitle>Pending Task Assignments</CardTitle>
                <CardDescription>Tasks assigned to you that need acceptance</CardDescription>
              </CardHeader>
              <CardContent>
                {pendingTasks.length === 0 ? (
                  <div className="text-center py-8">
                    <Clock className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No pending tasks</h3>
                    <p className="text-gray-500">All your tasks have been accepted or completed.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {pendingTasks.map((issue) => {
                      const task = workerTasks.find(t => t.issue_id === issue.issue_id);
                      return (
                        <div key={issue.issue_id} className="border rounded-lg p-6 space-y-4">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h3 className="text-lg font-medium text-gray-900">{issue.title}</h3>
                              <p className="text-gray-600 mt-2">{issue.description}</p>
                            </div>
                            <Badge className={`${getPriorityColor(issue.priority)} text-xs ml-4`}>
                              {issue.priority} priority
                            </Badge>
                          </div>
                          
                          <div className="flex items-center space-x-6 text-sm text-gray-500">
                            <div className="flex items-center">
                              <MapPin className="w-4 h-4 mr-1" />
                              {issue.location ? `${issue.location.lat.toFixed(4)}, ${issue.location.lng.toFixed(4)}` : 'Location not available'}
                            </div>
                            <div className="flex items-center">
                              <Clock className="w-4 h-4 mr-1" />
                              Assigned: {new Date(task?.assigned_at).toLocaleDateString()}
                            </div>
                          </div>

                          <div className="flex space-x-3">
                            <Button 
                              onClick={() => handleAcceptTask(task.assignment_id)}
                              className="bg-green-600 hover:bg-green-700"
                            >
                              <CheckCircle className="w-4 h-4 mr-2" />
                              Accept Task
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="active">
            <Card>
              <CardHeader>
                <CardTitle>Active Work</CardTitle>
                <CardDescription>Tasks you're currently working on</CardDescription>
              </CardHeader>
              <CardContent>
                {activeTasks.length === 0 ? (
                  <div className="text-center py-8">
                    <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No active tasks</h3>
                    <p className="text-gray-500">Accept pending tasks to start working.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {activeTasks.map((issue) => {
                      const task = workerTasks.find(t => t.issue_id === issue.issue_id);
                      const taskStatus = getTaskStatus(issue.issue_id);
                      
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
                          
                          <div className="flex items-center space-x-6 text-sm text-gray-500">
                            <div className="flex items-center">
                              <MapPin className="w-4 h-4 mr-1" />
                              {issue.location ? `${issue.location.lat.toFixed(4)}, ${issue.location.lng.toFixed(4)}` : 'Location not available'}
                            </div>
                            <div className="flex items-center">
                              <Clock className="w-4 h-4 mr-1" />
                              Started: {new Date(issue.created_at).toLocaleDateString()}
                            </div>
                          </div>

                          {/* Photo Upload Simulation */}
                          <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                            <div className="flex items-center justify-center space-x-2 text-gray-500">
                              <Camera className="w-5 h-5" />
                              <span className="text-sm">Upload proof photo (simulated)</span>
                            </div>
                          </div>

                          <div className="flex space-x-3">
                            {issue.status === 'assigned' && (
                              <Button 
                                onClick={() => handleStartWork(issue.issue_id)}
                                className="bg-blue-600 hover:bg-blue-700"
                              >
                                <Play className="w-4 h-4 mr-2" />
                                Start Work
                              </Button>
                            )}
                            {(issue.status === 'in_progress' || taskStatus === 'accepted') && (
                              <Button 
                                onClick={() => handleCompleteTask(task.assignment_id, issue.issue_id)}
                                className="bg-green-600 hover:bg-green-700"
                              >
                                <CheckSquare className="w-4 h-4 mr-2" />
                                Mark Complete
                              </Button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="completed">
            <Card>
              <CardHeader>
                <CardTitle>Completed Tasks</CardTitle>
                <CardDescription>Your successfully completed work</CardDescription>
              </CardHeader>
              <CardContent>
                {completedTasks.length === 0 ? (
                  <div className="text-center py-8">
                    <CheckCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No completed tasks yet</h3>
                    <p className="text-gray-500">Complete your first task to see it here.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {completedTasks.map((issue) => {
                      const task = workerTasks.find(t => t.issue_id === issue.issue_id);
                      
                      return (
                        <div key={issue.issue_id} className="border rounded-lg p-6 space-y-4 bg-green-50 border-green-200">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h3 className="text-lg font-medium text-gray-900">{issue.title}</h3>
                              <p className="text-gray-600 mt-2">{issue.description}</p>
                            </div>
                            <div className="flex space-x-2">
                              <Badge className="bg-green-100 text-green-800 text-xs">
                                Completed
                              </Badge>
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-6 text-sm text-gray-500">
                            <div className="flex items-center">
                              <MapPin className="w-4 h-4 mr-1" />
                              {issue.location ? `${issue.location.lat.toFixed(4)}, ${issue.location.lng.toFixed(4)}` : 'Location not available'}
                            </div>
                            <div className="flex items-center">
                              <CheckCircle className="w-4 h-4 mr-1 text-green-600" />
                              Completed: {issue.resolved_at ? new Date(issue.resolved_at).toLocaleDateString() : 'Recently'}
                            </div>
                          </div>
                        </div>
                      );
                    })}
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

export default WorkerDashboard;