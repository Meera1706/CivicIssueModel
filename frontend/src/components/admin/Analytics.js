import React, { useMemo } from 'react';
import { useLocalStorage } from '../../contexts/LocalStorageContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { 
  BarChart3, 
  PieChart, 
  TrendingUp, 
  Clock, 
  Users, 
  MapPin,
  Calendar,
  Activity,
  Target
} from 'lucide-react';

const Analytics = () => {
  const { issues, taskAssignments, workers, departments, citizens } = useLocalStorage();

  // Category Analysis
  const categoryStats = useMemo(() => {
    const categories = {};
    issues.forEach(issue => {
      const category = issue.category || issue.ai_predicted_category || 'other';
      categories[category] = (categories[category] || 0) + 1;
    });
    return Object.entries(categories).map(([category, count]) => ({
      category,
      count,
      percentage: ((count / issues.length) * 100).toFixed(1)
    })).sort((a, b) => b.count - a.count);
  }, [issues]);

  // Department Workload
  const departmentStats = useMemo(() => {
    return departments.map(dept => {
      const deptWorkers = workers.filter(w => w.department_id === dept.department_id);
      const deptAssignments = taskAssignments.filter(task => 
        deptWorkers.some(worker => worker.worker_id === task.worker_id)
      );
      const completedTasks = deptAssignments.filter(task => task.status === 'completed');
      
      return {
        name: dept.department_name,
        workers: deptWorkers.length,
        totalTasks: deptAssignments.length,
        completedTasks: completedTasks.length,
        efficiency: deptAssignments.length > 0 ? 
          ((completedTasks.length / deptAssignments.length) * 100).toFixed(1) : 0
      };
    });
  }, [departments, workers, taskAssignments]);

  // Resolution Time Analysis
  const resolutionStats = useMemo(() => {
    const resolvedIssues = issues.filter(issue => issue.resolved_at);
    if (resolvedIssues.length === 0) return { average: 0, fastest: 0, slowest: 0 };
    
    const resolutionTimes = resolvedIssues.map(issue => {
      const created = new Date(issue.created_at);
      const resolved = new Date(issue.resolved_at);
      return (resolved - created) / (1000 * 60 * 60 * 24); // days
    });
    
    return {
      average: (resolutionTimes.reduce((a, b) => a + b, 0) / resolutionTimes.length).toFixed(1),
      fastest: Math.min(...resolutionTimes).toFixed(1),
      slowest: Math.max(...resolutionTimes).toFixed(1)
    };
  }, [issues]);

  // Citizen Involvement
  const citizenStats = useMemo(() => {
    const activeCitizens = new Set();
    const multiplereporters = [];
    
    issues.forEach(issue => {
      issue.reported_by.forEach(citizenId => {
        activeCitizens.add(citizenId);
      });
      if (issue.report_count > 1) {
        multiplereporters.push(issue);
      }
    });
    
    return {
      totalCitizens: citizens.length,
      activeCitizens: activeCitizens.size,
      participationRate: ((activeCitizens.size / citizens.length) * 100).toFixed(1),
      multipleReports: multiplereporters.length
    };
  }, [issues, citizens]);

  // Trend Analysis (by month)
  const trendStats = useMemo(() => {
    const monthlyData = {};
    issues.forEach(issue => {
      const month = new Date(issue.created_at).toISOString().slice(0, 7); // YYYY-MM
      monthlyData[month] = (monthlyData[month] || 0) + 1;
    });
    
    const months = Object.keys(monthlyData).sort();
    return months.map(month => ({
      month,
      count: monthlyData[month],
      monthName: new Date(month + '-01').toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short' 
      })
    }));
  }, [issues]);

  // Status Distribution
  const statusStats = useMemo(() => {
    const statuses = {};
    issues.forEach(issue => {
      statuses[issue.status] = (statuses[issue.status] || 0) + 1;
    });
    return Object.entries(statuses).map(([status, count]) => ({
      status: status.replace('_', ' ').charAt(0).toUpperCase() + status.replace('_', ' ').slice(1),
      count,
      percentage: ((count / issues.length) * 100).toFixed(1)
    }));
  }, [issues]);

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
      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Issues</CardTitle>
            <Activity className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{issues.length}</div>
            <p className="text-xs text-muted-foreground">All time reports</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Citizens</CardTitle>
            <Users className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{citizenStats.activeCitizens}</div>
            <p className="text-xs text-muted-foreground">
              {citizenStats.participationRate}% participation rate
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Resolution</CardTitle>
            <Clock className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{resolutionStats.average}</div>
            <p className="text-xs text-muted-foreground">days average</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Multi Reports</CardTitle>
            <Target className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{citizenStats.multipleReports}</div>
            <p className="text-xs text-muted-foreground">issues with multiple reports</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Analysis */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <PieChart className="w-5 h-5 mr-2" />
              Category Distribution
            </CardTitle>
            <CardDescription>Issues by category type</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {categoryStats.map((item, index) => (
                <div key={item.category} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="text-lg">{getCategoryIcon(item.category)}</div>
                    <div>
                      <p className="text-sm font-medium capitalize">
                        {item.category.replace('_', ' ')}
                      </p>
                      <p className="text-xs text-gray-500">{item.percentage}% of total</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant="secondary">{item.count}</Badge>
                    <div 
                      className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden"
                    >
                      <div 
                        className="h-full bg-blue-500 transition-all duration-300"
                        style={{ width: `${item.percentage}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Department Workload */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <BarChart3 className="w-5 h-5 mr-2" />
              Department Performance
            </CardTitle>
            <CardDescription>Workload and efficiency by department</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {departmentStats.map((dept) => (
                <div key={dept.name} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-medium">{dept.name}</h4>
                    <Badge variant="outline">{dept.efficiency}% efficiency</Badge>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs text-gray-600">
                    <div className="text-center">
                      <div className="font-medium">{dept.workers}</div>
                      <div>Workers</div>
                    </div>
                    <div className="text-center">
                      <div className="font-medium">{dept.totalTasks}</div>
                      <div>Tasks</div>
                    </div>
                    <div className="text-center">
                      <div className="font-medium">{dept.completedTasks}</div>
                      <div>Completed</div>
                    </div>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-green-500 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${dept.efficiency}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Activity className="w-5 h-5 mr-2" />
              Status Overview
            </CardTitle>
            <CardDescription>Current status of all issues</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {statusStats.map((item) => (
                <div key={item.status} className="flex items-center justify-between">
                  <span className="text-sm font-medium">{item.status}</span>
                  <div className="flex items-center space-x-2">
                    <Badge variant="secondary">{item.count}</Badge>
                    <span className="text-xs text-gray-500 w-12 text-right">
                      {item.percentage}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Trend Analysis */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <TrendingUp className="w-5 h-5 mr-2" />
              Monthly Trends
            </CardTitle>
            <CardDescription>Issue reporting trends over time</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {trendStats.map((item) => (
                <div key={item.month} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <span className="text-sm font-medium">{item.monthName}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline">{item.count} issues</Badge>
                    <div className="w-16 h-2 bg-gray-200 rounded-full">
                      <div 
                        className="h-full bg-blue-500 rounded-full transition-all duration-300"
                        style={{ 
                          width: `${Math.max(10, (item.count / Math.max(...trendStats.map(t => t.count))) * 100)}%` 
                        }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Resolution Time Details */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Clock className="w-5 h-5 mr-2" />
            Resolution Time Analysis
          </CardTitle>
          <CardDescription>How quickly issues are being resolved</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{resolutionStats.fastest}</div>
              <p className="text-sm text-gray-600">Fastest Resolution (days)</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{resolutionStats.average}</div>
              <p className="text-sm text-gray-600">Average Resolution (days)</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">{resolutionStats.slowest}</div>
              <p className="text-sm text-gray-600">Slowest Resolution (days)</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Citizen Involvement Details */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Users className="w-5 h-5 mr-2" />
            Citizen Engagement
          </CardTitle>
          <CardDescription>Community participation metrics</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="text-sm font-medium mb-3">Participation Overview</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm">Total Registered Citizens</span>
                  <Badge variant="secondary">{citizenStats.totalCitizens}</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Active Reporters</span>
                  <Badge variant="secondary">{citizenStats.activeCitizens}</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Participation Rate</span>
                  <Badge className="bg-green-100 text-green-800">
                    {citizenStats.participationRate}%
                  </Badge>
                </div>
              </div>
            </div>
            <div>
              <h4 className="text-sm font-medium mb-3">Engagement Quality</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm">Issues with Multiple Reports</span>
                  <Badge variant="secondary">{citizenStats.multipleReports}</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Average Reports per Issue</span>
                  <Badge variant="secondary">
                    {issues.length > 0 ? 
                      (issues.reduce((sum, issue) => sum + issue.report_count, 0) / issues.length).toFixed(1) 
                      : 0
                    }
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Analytics;