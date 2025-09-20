import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useLocalStorage } from '../../contexts/LocalStorageContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { Alert, AlertDescription } from '../ui/alert';
import { useToast } from '../../hooks/use-toast';
import { 
  Plus, 
  MapPin, 
  Camera,
  CheckCircle,
  AlertTriangle,
  Zap,
  Upload,
  X
} from 'lucide-react';

const ReportIssue = ({ onIssueSubmitted }) => {
  const { user } = useAuth();
  const { issues, addIssue } = useLocalStorage();
  const { toast } = useToast();
  
  const [reportForm, setReportForm] = useState({
    title: '',
    description: '',
    priority: 'medium',
    location: null,
    manualLat: '',
    manualLng: '',
    category: '',
    photo: null
  });
  const [isReporting, setIsReporting] = useState(false);
  const [duplicateIssues, setDuplicateIssues] = useState([]);
  const [showDuplicateWarning, setShowDuplicateWarning] = useState(false);

  const categories = [
    { id: 'road_damage', name: 'Road Damage', icon: '🛣️', color: 'bg-orange-100 text-orange-800' },
    { id: 'garbage', name: 'Garbage/Waste', icon: '🗑️', color: 'bg-green-100 text-green-800' },
    { id: 'streetlight', name: 'Street Light', icon: '💡', color: 'bg-yellow-100 text-yellow-800' },
    { id: 'water_supply', name: 'Water Supply', icon: '💧', color: 'bg-blue-100 text-blue-800' },
    { id: 'public_safety', name: 'Public Safety', icon: '🚨', color: 'bg-red-100 text-red-800' },
    { id: 'parks', name: 'Parks & Recreation', icon: '🌳', color: 'bg-green-100 text-green-800' },
    { id: 'other', name: 'Other', icon: '📝', color: 'bg-gray-100 text-gray-800' }
  ];

  // AI Category Prediction Simulation
  const predictCategory = (title, description) => {
    const text = (title + ' ' + description).toLowerCase();
    
    if (text.includes('pothole') || text.includes('road') || text.includes('crack') || text.includes('asphalt')) {
      return 'road_damage';
    }
    if (text.includes('garbage') || text.includes('trash') || text.includes('waste') || text.includes('bin')) {
      return 'garbage';
    }
    if (text.includes('light') || text.includes('lamp') || text.includes('dark') || text.includes('bulb')) {
      return 'streetlight';
    }
    if (text.includes('water') || text.includes('leak') || text.includes('pipe') || text.includes('supply')) {
      return 'water_supply';
    }
    if (text.includes('safety') || text.includes('danger') || text.includes('unsafe') || text.includes('crime')) {
      return 'public_safety';
    }
    if (text.includes('park') || text.includes('tree') || text.includes('bench') || text.includes('playground')) {
      return 'parks';
    }
    
    return 'other';
  };

  // Duplicate Detection
  const checkForDuplicates = (title, location) => {
    if (!location) return [];
    
    const LOCATION_THRESHOLD = 0.001; // ~100 meters
    const similarIssues = issues.filter(issue => {
      if (!issue.location) return false; // Skip issues without location
      
      const distance = Math.sqrt(
        Math.pow(issue.location.lat - location.lat, 2) + 
        Math.pow(issue.location.lng - location.lng, 2)
      );
      
      const titleSimilarity = issue.title.toLowerCase().includes(title.toLowerCase().substring(0, 5)) ||
                             title.toLowerCase().includes(issue.title.toLowerCase().substring(0, 5));
      
      return distance < LOCATION_THRESHOLD && titleSimilarity && issue.status !== 'closed';
    });
    
    return similarIssues;
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const newLocation = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setReportForm({
            ...reportForm,
            location: newLocation,
            manualLat: '', // Clear manual coordinates when GPS is captured
            manualLng: ''
          });
          
          // Check for duplicates when location is set
          if (reportForm.title) {
            const duplicates = checkForDuplicates(reportForm.title, newLocation);
            setDuplicateIssues(duplicates);
            setShowDuplicateWarning(duplicates.length > 0);
          }
          
          toast({
            title: "Location captured",
            description: `Coordinates: ${newLocation.lat.toFixed(4)}, ${newLocation.lng.toFixed(4)}`,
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

  const handlePhotoUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setReportForm({
          ...reportForm,
          photo: {
            file: file,
            url: e.target.result, // This will be the base64 string
            name: file.name
          }
        });
      };
      reader.readAsDataURL(file);
      
      toast({
        title: "Photo uploaded",
        description: "Photo will be included with your report.",
      });
    }
  };

  const handleTitleChange = (title) => {
    setReportForm({ ...reportForm, title });
    
    // Auto-predict category based on title and description
    const predictedCategory = predictCategory(title, reportForm.description);
    if (predictedCategory !== reportForm.category) {
      setReportForm(prev => ({ ...prev, title, category: predictedCategory }));
    }
    
    // Check for duplicates
    if (reportForm.location) {
      const duplicates = checkForDuplicates(title, reportForm.location);
      setDuplicateIssues(duplicates);
      setShowDuplicateWarning(duplicates.length > 0);
    }
  };

  const handleDescriptionChange = (description) => {
    setReportForm({ ...reportForm, description });
    
    // Auto-predict category
    const predictedCategory = predictCategory(reportForm.title, description);
    if (predictedCategory !== reportForm.category) {
      setReportForm(prev => ({ ...prev, description, category: predictedCategory }));
    }
  };

  const handleReportSubmit = (e) => {
    e.preventDefault();
    setIsReporting(true);

    // Check if we have either GPS location or manual coordinates
    const hasGPSLocation = reportForm.location;
    const hasManualCoords = reportForm.manualLat && reportForm.manualLng;
    
    if (!hasGPSLocation && !hasManualCoords) {
      toast({
        title: "Location Required",
        description: "Please capture your location or enter coordinates manually before submitting.",
        variant: "destructive"
      });
      setIsReporting(false);
      return;
    }

    if (!reportForm.category) {
      toast({
        title: "Category Required",
        description: "Please select a category for your issue.",
        variant: "destructive"
      });
      setIsReporting(false);
      return;
    }

    // Check if user wants to proceed despite duplicates
    if (showDuplicateWarning && duplicateIssues.length > 0) {
      const existingIssue = duplicateIssues[0];
      // Update report count instead of creating new issue
      const updatedIssues = issues.map(issue => 
        issue.issue_id === existingIssue.issue_id
          ? { 
              ...issue, 
              report_count: issue.report_count + 1,
              reported_by: [...issue.reported_by, user.id]
            }
          : issue
      );
      localStorage.setItem('issues', JSON.stringify(updatedIssues));
      
      toast({
        title: "Report Added to Existing Issue",
        description: "Your report has been added to an existing similar issue. Thank you for helping!",
      });
    } else {
      // Create location object from GPS or manual coordinates
      let issueLocation = reportForm.location;
      if (!issueLocation && reportForm.manualLat && reportForm.manualLng) {
        issueLocation = {
          lat: parseFloat(reportForm.manualLat),
          lng: parseFloat(reportForm.manualLng)
        };
      }

      // Create new issue
      const newIssue = {
        title: reportForm.title,
        description: reportForm.description,
        location: issueLocation,
        status: 'reported',
        priority: reportForm.priority,
        category: reportForm.category,
        photo_url: reportForm.photo?.url || null,
        report_count: 1,
        reported_by: [user.id],
        ai_predicted_category: reportForm.category
      };

      addIssue(newIssue);

      toast({
        title: "Issue Reported Successfully",
        description: "Your issue has been submitted and will be reviewed by the authorities.",
      });
    }

    // Reset form
    setReportForm({
      title: '',
      description: '',
      priority: 'medium',
      location: null,
      manualLat: '',
      manualLng: '',
      category: '',
      photo: null
    });
    setDuplicateIssues([]);
    setShowDuplicateWarning(false);
    setIsReporting(false);
    
    if (onIssueSubmitted) {
      onIssueSubmitted();
    }
  };

  const getCategoryInfo = (categoryId) => {
    return categories.find(cat => cat.id === categoryId) || categories[categories.length - 1];
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Plus className="w-5 h-5 mr-2" />
          Report New Issue
        </CardTitle>
        <CardDescription>Help improve your community by reporting issues</CardDescription>
      </CardHeader>
      <CardContent>
        {showDuplicateWarning && duplicateIssues.length > 0 && (
          <Alert className="mb-6 border-yellow-200 bg-yellow-50">
            <AlertTriangle className="h-4 w-4 text-yellow-600" />
            <AlertDescription className="text-yellow-800">
              <strong>Similar issue found nearby!</strong> There's already a report for "{duplicateIssues[0].title}" 
              in this area with {duplicateIssues[0].report_count} report(s). 
              Submitting will add your report to the existing issue.
              <Button 
                variant="link" 
                className="p-0 h-auto text-yellow-800 underline ml-2"
                onClick={() => setShowDuplicateWarning(false)}
              >
                Continue anyway
              </Button>
            </AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleReportSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="title">Issue Title *</Label>
            <Input
              id="title"
              placeholder="Brief description of the issue"
              value={reportForm.title}
              onChange={(e) => handleTitleChange(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Detailed Description *</Label>
            <Textarea
              id="description"
              placeholder="Provide detailed information about the issue"
              value={reportForm.description}
              onChange={(e) => handleDescriptionChange(e.target.value)}
              required
              rows={4}
            />
          </div>

          {/* AI Predicted Category */}
          {reportForm.category && (
            <div className="space-y-2">
              <Label>AI Predicted Category</Label>
              <div className="flex items-center space-x-2">
                <Zap className="w-4 h-4 text-blue-500" />
                <Badge className={getCategoryInfo(reportForm.category).color}>
                  {getCategoryInfo(reportForm.category).icon} {getCategoryInfo(reportForm.category).name}
                </Badge>
                <span className="text-sm text-gray-500">(Auto-detected)</span>
              </div>
            </div>
          )}

          {/* Manual Category Selection */}
          <div className="space-y-2">
            <Label>Category (Override AI prediction if needed)</Label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {categories.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setReportForm({...reportForm, category: category.id})}
                  className={`p-3 text-left border rounded-lg transition-colors ${
                    reportForm.category === category.id 
                      ? 'border-blue-500 bg-blue-50' 
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="text-lg mb-1">{category.icon}</div>
                  <div className="text-sm font-medium">{category.name}</div>
                </button>
              ))}
            </div>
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

          {/* Photo Upload */}
          <div className="space-y-2">
            <Label>Photo Evidence</Label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
              {reportForm.photo ? (
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Camera className="w-5 h-5 text-green-600" />
                    <div>
                      <p className="text-sm font-medium text-green-600">Photo uploaded</p>
                      <p className="text-xs text-gray-500">{reportForm.photo.name}</p>
                    </div>
                  </div>
                  <Button 
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setReportForm({...reportForm, photo: null})}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ) : (
                <div className="text-center">
                  <Camera className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <div className="mb-2">
                    <label htmlFor="photo-upload" className="cursor-pointer">
                      <span className="text-blue-600 hover:text-blue-500 font-medium">Upload photo</span>
                      <span className="text-gray-500"> or drag and drop</span>
                    </label>
                    <input
                      id="photo-upload"
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </div>
                  <p className="text-xs text-gray-400">PNG, JPG up to 10MB</p>
                </div>
              )}
            </div>
          </div>

          {/* Location Capture */}
          <div className="space-y-2">
            <Label>Location *</Label>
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
                <div className="flex items-center text-sm text-green-600">
                  <CheckCircle className="w-4 h-4 mr-1" />
                  Location captured ({reportForm.location.lat.toFixed(4)}, {reportForm.location.lng.toFixed(4)})
                </div>
              )}
            </div>
            
            {/* Manual Coordinates Input */}
            <div className="mt-3">
              <div className="flex items-center mb-2">
                <div className="flex-1 border-t border-gray-300"></div>
                <span className="px-3 text-sm text-gray-500">OR</span>
                <div className="flex-1 border-t border-gray-300"></div>
              </div>
              <div className="space-y-2">
                <Label className="text-sm">Enter coordinates manually</Label>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label htmlFor="manual-lat" className="text-xs text-gray-600">Latitude</Label>
                    <Input
                      id="manual-lat"
                      type="number"
                      step="any"
                      placeholder="e.g., 28.6139"
                      value={reportForm.manualLat}
                      onChange={(e) => {
                        const newLat = e.target.value;
                        const updatedForm = {
                          ...reportForm,
                          manualLat: newLat,
                          location: null // Clear GPS location when manual coords are entered
                        };
                        setReportForm(updatedForm);
                        
                        // Check for duplicates if both coords and title are available
                        if (newLat && reportForm.manualLng && reportForm.title) {
                          const manualLocation = {
                            lat: parseFloat(newLat),
                            lng: parseFloat(reportForm.manualLng)
                          };
                          const duplicates = checkForDuplicates(reportForm.title, manualLocation);
                          setDuplicateIssues(duplicates);
                          setShowDuplicateWarning(duplicates.length > 0);
                        }
                      }}
                      className="w-full"
                    />
                  </div>
                  <div>
                    <Label htmlFor="manual-lng" className="text-xs text-gray-600">Longitude</Label>
                    <Input
                      id="manual-lng"
                      type="number"
                      step="any"
                      placeholder="e.g., 77.2090"
                      value={reportForm.manualLng}
                      onChange={(e) => {
                        const newLng = e.target.value;
                        const updatedForm = {
                          ...reportForm,
                          manualLng: newLng,
                          location: null // Clear GPS location when manual coords are entered
                        };
                        setReportForm(updatedForm);
                        
                        // Check for duplicates if both coords and title are available
                        if (reportForm.manualLat && newLng && reportForm.title) {
                          const manualLocation = {
                            lat: parseFloat(reportForm.manualLat),
                            lng: parseFloat(newLng)
                          };
                          const duplicates = checkForDuplicates(reportForm.title, manualLocation);
                          setDuplicateIssues(duplicates);
                          setShowDuplicateWarning(duplicates.length > 0);
                        }
                      }}
                      className="w-full"
                    />
                  </div>
                </div>
                {reportForm.manualLat && reportForm.manualLng && (
                  <div className="flex items-center text-sm text-blue-600">
                    <CheckCircle className="w-4 h-4 mr-1" />
                    Manual coordinates: ({reportForm.manualLat}, {reportForm.manualLng})
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <Button 
            type="submit" 
            className="w-full bg-blue-600 hover:bg-blue-700"
            disabled={isReporting || (!reportForm.location && !(reportForm.manualLat && reportForm.manualLng)) || !reportForm.category}
          >
            {isReporting ? (
              <>
                <Upload className="w-4 h-4 mr-2 animate-pulse" />
                Submitting Report...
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
  );
};

export default ReportIssue;