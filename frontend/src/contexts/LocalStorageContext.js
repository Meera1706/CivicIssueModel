import React, { createContext, useContext, useState, useEffect } from 'react';

const LocalStorageContext = createContext();

export const useLocalStorage = () => {
  const context = useContext(LocalStorageContext);
  if (!context) {
    throw new Error('useLocalStorage must be used within a LocalStorageProvider');
  }
  return context;
};

export const LocalStorageProvider = ({ children }) => {
  const [citizens, setCitizens] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [issues, setIssues] = useState([]);
  const [taskAssignments, setTaskAssignments] = useState([]);
  const [analytics, setAnalytics] = useState([]);

  // Initialize with mock data
  const initializeMockData = () => {
    const mockDepartments = [
      {
        department_id: 'dept_1',
        department_name: 'Public Works',
        description: 'Road maintenance, streetlights, and infrastructure'
      },
      {
        department_id: 'dept_2', 
        department_name: 'Sanitation',
        description: 'Waste management and cleanliness'
      },
      {
        department_id: 'dept_3',
        department_name: 'Water & Sewage',
        description: 'Water supply and sewage management'
      },
      {
        department_id: 'dept_4',
        department_name: 'Parks & Recreation',
        description: 'Park maintenance and recreational facilities'
      }
    ];

    const mockCitizens = [
      {
        citizen_id: 'citizen_1',
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123',
        created_at: new Date().toISOString()
      },
      {
        citizen_id: 'citizen_2',
        name: 'Jane Smith',
        email: 'jane@example.com',
        password: 'password123',
        created_at: new Date().toISOString()
      }
    ];

    const mockWorkers = [
      {
        worker_id: 'worker_1',
        name: 'Mike Johnson',
        email: 'mike@work.com',
        password: 'worker123',
        department_id: 'dept_1',
        created_at: new Date().toISOString()
      },
      {
        worker_id: 'worker_2',
        name: 'Sarah Wilson',
        email: 'sarah@work.com',
        password: 'worker123',
        department_id: 'dept_2',
        created_at: new Date().toISOString()
      }
    ];

    const mockAdmins = [
      {
        admin_id: 'admin_1',
        name: 'Admin User',
        email: 'admin@city.gov',
        password: 'admin123',
        created_at: new Date().toISOString()
      }
    ];

    const mockIssues = [
      {
        issue_id: 'issue_1',
        title: 'Pothole on Main Street',
        description: 'Large pothole causing traffic issues',
        location: { lat: 40.7128, lng: -74.0060 },
        status: 'reported',
        priority: 'high',
        report_count: 3,
        reported_by: ['citizen_1', 'citizen_2'],
        created_at: new Date().toISOString(),
        resolved_at: null
      },
      {
        issue_id: 'issue_2',
        title: 'Broken Streetlight',
        description: 'Streetlight not working on Oak Avenue',
        location: { lat: 40.7589, lng: -73.9851 },
        status: 'assigned',
        priority: 'medium',
        report_count: 1,
        reported_by: ['citizen_1'],
        created_at: new Date().toISOString(),
        resolved_at: null
      }
    ];

    // Only initialize if data doesn't exist
    if (!localStorage.getItem('departments')) {
      localStorage.setItem('departments', JSON.stringify(mockDepartments));
    }
    if (!localStorage.getItem('citizens')) {
      localStorage.setItem('citizens', JSON.stringify(mockCitizens));
    }
    if (!localStorage.getItem('workers')) {
      localStorage.setItem('workers', JSON.stringify(mockWorkers));
    }
    if (!localStorage.getItem('admins')) {
      localStorage.setItem('admins', JSON.stringify(mockAdmins));
    }
    if (!localStorage.getItem('issues')) {
      localStorage.setItem('issues', JSON.stringify(mockIssues));
    }
    if (!localStorage.getItem('task_assignments')) {
      localStorage.setItem('task_assignments', JSON.stringify([]));
    }
    if (!localStorage.getItem('analytics')) {
      localStorage.setItem('analytics', JSON.stringify([]));
    }
  };

  const loadData = () => {
    setCitizens(JSON.parse(localStorage.getItem('citizens') || '[]'));
    setWorkers(JSON.parse(localStorage.getItem('workers') || '[]'));
    setAdmins(JSON.parse(localStorage.getItem('admins') || '[]'));
    setDepartments(JSON.parse(localStorage.getItem('departments') || '[]'));
    setIssues(JSON.parse(localStorage.getItem('issues') || '[]'));
    setTaskAssignments(JSON.parse(localStorage.getItem('task_assignments') || '[]'));
    setAnalytics(JSON.parse(localStorage.getItem('analytics') || '[]'));
  };

  useEffect(() => {
    initializeMockData();
    loadData();
  }, []);

  const updateIssues = (newIssues) => {
    setIssues(newIssues);
    localStorage.setItem('issues', JSON.stringify(newIssues));
  };

  const updateTaskAssignments = (newAssignments) => {
    setTaskAssignments(newAssignments);
    localStorage.setItem('task_assignments', JSON.stringify(newAssignments));
  };

  const addIssue = (issue) => {
    const newIssue = {
      ...issue,
      issue_id: `issue_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      created_at: new Date().toISOString(),
      resolved_at: null
    };
    const updatedIssues = [...issues, newIssue];
    updateIssues(updatedIssues);
    return newIssue;
  };

  const value = {
    citizens,
    workers,
    admins,
    departments,
    issues,
    taskAssignments,
    analytics,
    updateIssues,
    updateTaskAssignments,
    addIssue,
    loadData
  };

  return (
    <LocalStorageContext.Provider value={value}>
      {children}
    </LocalStorageContext.Provider>
  );
};