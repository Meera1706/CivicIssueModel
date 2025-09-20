import React, { useState } from 'react';
import { useLocalStorage } from '../../contexts/LocalStorageContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Textarea } from '../ui/textarea';
import { Alert, AlertDescription } from '../ui/alert';
import { useToast } from '../../hooks/use-toast';
import { 
  Eye, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Camera,
  MapPin,
  User,
  MessageSquare,
  AlertTriangle
} from 'lucide-react';

const IssueVerification = () => {
  const { 
    issues, 
    taskAssignments, 
    workers, 
    updateIssues, 
    updateTaskAssignments 
  } = useLocalStorage();
  const { toast } = useToast();
  
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [verificationNotes, setVerificationNotes] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  // Get issues that need verification (completed tasks)
  const issuesNeedingVerification = issues.filter(issue => {
    const task = taskAssignments.find(t => t.issue_id === issue.issue_id);
    return task && task.status === 'completed' && issue.status !== 'resolved' && issue.status !== 'closed';
  });

  const getWorkerInfo = (workerId) => {
    return workers.find(w => w.worker_id === workerId);
  };

  const getTaskInfo = (issueId) => {
    return taskAssignments.find(t => t.issue_id === issueId);
  };

  const handleVerifyResolution = async (issueId, approved) => {
    setIsProcessing(true);
    
    try {
      const task = taskAssignments.find(t => t.issue_id === issueId);
      
      if (approved) {
        // Approve resolution
        const updatedIssues = issues.map(issue => 
          issue.issue_id === issueId 
            ? { 
                ...issue, 
                status: 'resolved',
                resolved_at: new Date().toISOString(),
                verification_notes: verificationNotes,
                verified_by: 'admin_1' // Current admin
              }
            : issue
        );
        updateIssues(updatedIssues);
        
        toast({
          title: "Resolution Approved",
          description: "The issue has been marked as resolved.",
        });
      } else {
        // Reject resolution - send back for rework
        const updatedTasks = taskAssignments.map(t => 
          t.assignment_id === task.assignment_id
            ? { 
                ...t, 
                status: 'rejected',
                rejection_reason: verificationNotes,
                rejected_at: new Date().toISOString()
              }
            : t
        );
        updateTaskAssignments(updatedTasks);
        
        const updatedIssues = issues.map(issue => 
          issue.issue_id === issueId 
            ? { ...issue, status: 'assigned' }
            : issue
        );
        updateIssues(updatedIssues);
        
        toast({
          title: "Resolution Rejected",
          description: "The task has been sent back to the worker for rework.",
          variant: "destructive"
        });
      }
      
      setSelectedIssue(null);
      setVerificationNotes('');
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to process verification. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Issue Verification</h2>
          <p className="text-gray-600">Review and verify completed work</p>
        </div>
        <Badge variant="secondary" className="text-lg px-3 py-1">
          {issuesNeedingVerification.length} pending verification
        </Badge>
      </div>

      {issuesNeedingVerification.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">All caught up!</h3>
            <p className="text-gray-500">No issues need verification at the moment.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          {issuesNeedingVerification.map((issue) => {
            const task = getTaskInfo(issue.issue_id);
            const worker = getWorkerInfo(task?.worker_id);
            
            return (
              <Card key={issue.issue_id} className="border-l-4 border-l-blue-500">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <CardTitle className="flex items-center">
                        <span className="text-lg mr-2">
                          {getCategoryIcon(issue.category || issue.ai_predicted_category)}
                        </span>
                        {issue.title}
                      </CardTitle>
                      <CardDescription>{issue.description}</CardDescription>
                    </div>
                    <div className="flex space-x-2">
                      <Badge className={getPriorityColor(issue.priority)}>
                        {issue.priority}
                      </Badge>
                      <Badge variant="outline">
                        Verification Needed
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  {/* Issue Details */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div className="flex items-center text-gray-600">
                      <MapPin className="w-4 h-4 mr-2" />
                      {issue.location ? `${issue.location.lat.toFixed(4)}, ${issue.location.lng.toFixed(4)}` : 'Location not available'}
                    </div>
                    <div className="flex items-center text-gray-600">
                      <Clock className="w-4 h-4 mr-2" />
                      Reported: {new Date(issue.created_at).toLocaleDateString()}
                    </div>
                    <div className="flex items-center text-gray-600">
                      <User className="w-4 h-4 mr-2" />
                      {issue.report_count} citizen report(s)
                    </div>
                  </div>

                  {/* Worker Information */}
                  {worker && (
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <h4 className="font-medium text-blue-900 mb-2">Assigned Worker</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-blue-800">
                        <div>Name: {worker.name}</div>
                        <div>Email: {worker.email}</div>
                        <div>Completed: {task?.completed_at ? new Date(task.completed_at).toLocaleDateString() : 'Recently'}</div>
                      </div>
                    </div>
                  )}

                  {/* Original Photo */}
                  {issue.photo_url && (
                    <div className="space-y-2">
                      <h4 className="text-sm font-medium text-gray-700">Original Issue Photo</h4>
                      <div className="border rounded-lg p-3 bg-gray-50">
                        <div className="flex items-center space-x-2 text-gray-600">
                          <Camera className="w-4 h-4" />
                          <span className="text-sm">Issue documentation photo</span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                          URL: {issue.photo_url}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Worker's Proof Photo (Simulated) */}
                  <div className="space-y-2">
                    <h4 className="text-sm font-medium text-gray-700">Worker's Completion Proof</h4>
                    <div className="border rounded-lg p-3 bg-green-50">
                      <div className="flex items-center space-x-2 text-green-700">
                        <Camera className="w-4 h-4" />
                        <span className="text-sm">Resolution proof photo</span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        Simulated: proof_photo_worker_{worker?.worker_id}_{Date.now()}.jpg
                      </p>
                    </div>
                  </div>

                  {/* Verification Actions */}
                  <div className="pt-4 border-t">
                    {selectedIssue === issue.issue_id ? (
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <label className="text-sm font-medium">Verification Notes</label>
                          <Textarea
                            placeholder="Add verification notes or feedback..."
                            value={verificationNotes}
                            onChange={(e) => setVerificationNotes(e.target.value)}
                            rows={3}
                          />
                        </div>
                        
                        <div className="flex space-x-3">
                          <Button 
                            onClick={() => handleVerifyResolution(issue.issue_id, true)}
                            disabled={isProcessing}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Approve Resolution
                          </Button>
                          
                          <Button 
                            onClick={() => handleVerifyResolution(issue.issue_id, false)}
                            disabled={isProcessing}
                            variant="destructive"
                          >
                            <XCircle className="w-4 h-4 mr-2" />
                            Reject & Send Back
                          </Button>
                          
                          <Button 
                            onClick={() => {
                              setSelectedIssue(null);
                              setVerificationNotes('');
                            }}
                            variant="outline"
                            disabled={isProcessing}
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <Button 
                        onClick={() => setSelectedIssue(issue.issue_id)}
                        className="bg-blue-600 hover:bg-blue-700"
                      >
                        <Eye className="w-4 h-4 mr-2" />
                        Review & Verify
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Verification Guidelines */}
      <Card className="bg-yellow-50 border-yellow-200">
        <CardHeader>
          <CardTitle className="flex items-center text-yellow-800">
            <AlertTriangle className="w-5 h-5 mr-2" />
            Verification Guidelines
          </CardTitle>
        </CardHeader>
        <CardContent className="text-yellow-800">
          <ul className="space-y-1 text-sm">
            <li>• Check if the worker's proof photo shows proper resolution of the issue</li>
            <li>• Verify that the work matches the original problem description</li>
            <li>• Ensure quality standards are met before approval</li>
            <li>• If rejecting, provide clear feedback for improvement</li>
            <li>• Consider citizen reports and issue priority in your decision</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
};

export default IssueVerification;