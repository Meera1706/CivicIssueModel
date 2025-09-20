import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default markers in React Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Create custom colored icons for different issue statuses
const createIcon = (color) => {
  return L.divIcon({
    className: 'custom-div-icon',
    html: `<div style="background-color: ${color}; width: 20px; height: 20px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>`,
    iconSize: [20, 20],
    iconAnchor: [10, 10]
  });
};

const statusIcons = {
  'reported': createIcon('#6b7280'), // gray
  'assigned': createIcon('#eab308'), // yellow
  'in_progress': createIcon('#3b82f6'), // blue
  'resolved': createIcon('#10b981'), // green
  'closed': createIcon('#374151') // dark gray
};

const IssueMap = ({ issues }) => {
  // Default center (New York City)
  const defaultCenter = [40.7128, -74.0060];
  
  // Calculate map center based on issues
  const validIssues = issues.filter(issue => issue.location && issue.location.lat && issue.location.lng);
  const mapCenter = validIssues.length > 0 
    ? [
        validIssues.reduce((sum, issue) => sum + issue.location.lat, 0) / validIssues.length,
        validIssues.reduce((sum, issue) => sum + issue.location.lng, 0) / validIssues.length
      ]
    : defaultCenter;

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'low': return '#10b981'; // green
      case 'medium': return '#f59e0b'; // amber
      case 'high': return '#f97316'; // orange
      case 'critical': return '#ef4444'; // red
      default: return '#6b7280'; // gray
    }
  };

  return (
    <div className="h-96 w-full rounded-lg overflow-hidden">
      <MapContainer
        center={mapCenter}
        zoom={12}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        
        {validIssues.map((issue) => (
          <Marker
            key={issue.issue_id}
            position={[issue.location.lat, issue.location.lng]}
            icon={statusIcons[issue.status] || statusIcons['reported']}
          >
            <Popup>
              <div className="p-2 min-w-48">
                <h3 className="font-semibold text-gray-900 mb-2">{issue.title}</h3>
                <p className="text-sm text-gray-600 mb-3">{issue.description}</p>
                
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">Status:</span>
                    <span className="text-xs font-medium capitalize" style={{ color: getPriorityColor(issue.priority) }}>
                      {issue.status.replace('_', ' ')}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">Priority:</span>
                    <span 
                      className="text-xs font-medium capitalize px-2 py-1 rounded-full text-white"
                      style={{ backgroundColor: getPriorityColor(issue.priority) }}
                    >
                      {issue.priority}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">Reports:</span>
                    <span className="text-xs font-medium">{issue.report_count}</span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">Created:</span>
                    <span className="text-xs">{new Date(issue.created_at).toLocaleDateString()}</span>
                  </div>
                  
                  <div className="text-xs text-gray-500 pt-2 border-t">
                    Lat: {issue.location.lat.toFixed(4)}, Lng: {issue.location.lng.toFixed(4)}
                  </div>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      
      {/* Legend */}
      <div className="absolute bottom-4 right-4 bg-white p-3 rounded-lg shadow-lg border z-[1000]">
        <h4 className="text-sm font-semibold mb-2">Issue Status</h4>
        <div className="space-y-1">
          {Object.entries(statusIcons).map(([status, icon]) => (
            <div key={status} className="flex items-center space-x-2">
              <div 
                className="w-4 h-4 rounded-full border border-gray-300"
                style={{ 
                  backgroundColor: status === 'reported' ? '#6b7280' :
                                   status === 'assigned' ? '#eab308' :
                                   status === 'in_progress' ? '#3b82f6' :
                                   status === 'resolved' ? '#10b981' : '#374151'
                }}
              ></div>
              <span className="text-xs capitalize">{status.replace('_', ' ')}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default IssueMap;