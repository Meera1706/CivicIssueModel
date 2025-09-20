import React, { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useLocalStorage } from '../../contexts/LocalStorageContext';
import { Badge } from '../ui/badge';
import { Alert, AlertDescription } from '../ui/alert';
import { Button } from '../ui/button';
import { 
  Bell, 
  CheckCircle, 
  Clock, 
  UserCheck, 
  Play, 
  X,
  AlertCircle
} from 'lucide-react';

const StatusNotification = () => {
  const { user } = useAuth();
  const { issues } = useLocalStorage();
  const [notifications, setNotifications] = useState([]);
  const [lastCheckTime, setLastCheckTime] = useState(() => {
    return localStorage.getItem(`lastNotificationCheck_${user.id}`) || new Date().toISOString();
  });

  useEffect(() => {
    if (user.role !== 'citizen') return;

    // Get user's issues
    const userIssues = issues.filter(issue => 
      issue.reported_by.includes(user.id)
    );

    // Check for status changes since last check
    const newNotifications = [];
    const lastCheck = new Date(lastCheckTime);

    userIssues.forEach(issue => {
      const issueUpdated = new Date(issue.updated_at || issue.created_at);
      
      if (issueUpdated > lastCheck) {
        newNotifications.push({
          id: `${issue.issue_id}_${issue.status}`,
          issue,
          type: 'status_update',
          timestamp: issueUpdated
        });
      }
    });

    setNotifications(newNotifications);
    
    // Update last check time
    const currentTime = new Date().toISOString();
    setLastCheckTime(currentTime);
    localStorage.setItem(`lastNotificationCheck_${user.id}`, currentTime);
  }, [issues, user, lastCheckTime]);

  const getStatusIcon = (status) => {
    switch (status) {
      case 'reported': return <Clock className="w-4 h-4 text-gray-500" />;
      case 'assigned': return <UserCheck className="w-4 h-4 text-yellow-500" />;
      case 'in_progress': return <Play className="w-4 h-4 text-blue-500" />;
      case 'resolved': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'closed': return <CheckCircle className="w-4 h-4 text-gray-500" />;
      default: return <AlertCircle className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusMessage = (status, issueTitle) => {
    switch (status) {
      case 'reported': 
        return `Your issue "${issueTitle}" has been submitted and is awaiting assignment.`;
      case 'assigned': 
        return `A worker has been assigned to your issue "${issueTitle}".`;
      case 'in_progress': 
        return `Work has started on your issue "${issueTitle}".`;
      case 'pending_review': 
        return `Work on your issue "${issueTitle}" is complete and under admin review.`;
      case 'resolved': 
        return `Your issue "${issueTitle}" has been resolved! Thank you for reporting.`;
      case 'closed': 
        return `Your issue "${issueTitle}" has been closed.`;
      default: 
        return `Update on your issue "${issueTitle}".`;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'reported': return 'border-gray-300 bg-gray-50';
      case 'assigned': return 'border-yellow-300 bg-yellow-50';
      case 'in_progress': return 'border-blue-300 bg-blue-50';
      case 'pending_review': return 'border-purple-300 bg-purple-50';
      case 'resolved': return 'border-green-300 bg-green-50';
      case 'closed': return 'border-gray-300 bg-gray-50';
      default: return 'border-gray-300 bg-gray-50';
    }
  };

  const dismissNotification = (notificationId) => {
    setNotifications(notifications.filter(n => n.id !== notificationId));
  };

  const dismissAll = () => {
    setNotifications([]);
  };

  if (user.role !== 'citizen' || notifications.length === 0) {
    return null;
  }

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2 max-w-sm">
      {/* Header */}
      {notifications.length > 1 && (
        <div className="flex items-center justify-between bg-white p-2 rounded-lg shadow-lg border">
          <div className="flex items-center space-x-2">
            <Bell className="w-4 h-4 text-blue-500" />
            <span className="text-sm font-medium">{notifications.length} new updates</span>
          </div>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={dismissAll}
            className="text-xs h-6"
          >
            Dismiss All
          </Button>
        </div>
      )}

      {/* Notifications */}
      {notifications.slice(0, 3).map((notification) => (
        <Alert 
          key={notification.id}
          className={`shadow-lg border-l-4 ${getStatusColor(notification.issue.status)} animate-slide-in`}
        >
          <div className="flex items-start justify-between">
            <div className="flex items-start space-x-3 flex-1">
              {getStatusIcon(notification.issue.status)}
              <div className="flex-1">
                <AlertDescription className="text-sm">
                  {getStatusMessage(notification.issue.status, notification.issue.title)}
                </AlertDescription>
                <div className="flex items-center space-x-2 mt-2">
                  <Badge variant="outline" className="text-xs">
                    {notification.issue.status.replace('_', ' ').toUpperCase()}
                  </Badge>
                  <span className="text-xs text-gray-500">
                    {new Date(notification.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              </div>
            </div>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => dismissNotification(notification.id)}
              className="h-6 w-6 p-0 text-gray-400 hover:text-gray-600"
            >
              <X className="w-3 h-3" />
            </Button>
          </div>
        </Alert>
      ))}

      {notifications.length > 3 && (
        <div className="text-center">
          <Button variant="link" size="sm" onClick={dismissAll} className="text-xs">
            +{notifications.length - 3} more updates
          </Button>
        </div>
      )}

      <style jsx>{`
        @keyframes slide-in {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        
        .animate-slide-in {
          animation: slide-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

export default StatusNotification;