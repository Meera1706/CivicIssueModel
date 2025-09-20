import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Alert, AlertDescription } from '../ui/alert';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../hooks/use-toast';
import { Users, HardHat, Shield, Mail, Lock, UserPlus } from 'lucide-react';

const Login = () => {
  const [loginData, setLoginData] = useState({
    email: '',
    password: '',
    role: 'citizen'
  });
  const [registerData, setRegisterData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'citizen',
    department_id: ''
  });
  const [isRegistering, setIsRegistering] = useState(false);
  const [error, setError] = useState('');
  
  const { login, register } = useAuth();
  const { toast } = useToast();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    
    const success = login(loginData.email, loginData.password, loginData.role);
    
    if (success) {
      toast({
        title: "Login Successful",
        description: `Welcome back! Redirecting to ${loginData.role} dashboard.`,
      });
    } else {
      setError('Invalid credentials. Please check your email, password, and role.');
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    
    if (registerData.role === 'worker' && !registerData.department_id) {
      setError('Please select a department for worker registration.');
      return;
    }
    
    const success = register(registerData, registerData.role);
    
    if (success) {
      toast({
        title: "Registration Successful",
        description: "Account created successfully! Please login with your credentials.",
      });
      setIsRegistering(false);
      setRegisterData({
        name: '',
        email: '',
        password: '',
        role: 'citizen',
        department_id: ''
      });
    } else {
      setError('Registration failed. Please try again.');
    }
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case 'citizen': return <Users className="w-5 h-5" />;
      case 'worker': return <HardHat className="w-5 h-5" />;
      case 'admin': return <Shield className="w-5 h-5" />;
      default: return <Users className="w-5 h-5" />;
    }
  };

  const getDemoCredentials = (role) => {
    switch (role) {
      case 'citizen': return { email: 'john@example.com', password: 'password123' };
      case 'worker': return { email: 'mike@work.com', password: 'worker123' };
      case 'admin': return { email: 'admin@city.gov', password: 'admin123' };
      default: return { email: '', password: '' };
    }
  };

  const fillDemoCredentials = (role) => {
    const demo = getDemoCredentials(role);
    setLoginData({
      email: demo.email,
      password: demo.password,
      role: role
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-gray-100 p-4">
      <Card className="w-full max-w-md shadow-xl border-0 bg-white/80 backdrop-blur-sm">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center mb-4">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-2xl font-bold text-gray-900">
            Citizen Issue Reporter
          </CardTitle>
          <CardDescription className="text-gray-600">
            {isRegistering ? 'Create your account' : 'Sign in to your account'}
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          {error && (
            <Alert className="mb-4 border-red-200 bg-red-50">
              <AlertDescription className="text-red-800">{error}</AlertDescription>
            </Alert>
          )}

          {!isRegistering ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <Tabs 
                value={loginData.role} 
                onValueChange={(value) => setLoginData({...loginData, role: value})}
                className="mb-6"
              >
                <TabsList className="grid w-full grid-cols-3 bg-gray-100">
                  <TabsTrigger value="citizen" className="flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    Citizen
                  </TabsTrigger>
                  <TabsTrigger value="worker" className="flex items-center gap-2">
                    <HardHat className="w-4 h-4" />
                    Worker
                  </TabsTrigger>
                  <TabsTrigger value="admin" className="flex items-center gap-2">
                    <Shield className="w-4 h-4" />
                    Admin
                  </TabsTrigger>
                </TabsList>
              </Tabs>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter your email"
                    value={loginData.email}
                    onChange={(e) => setLoginData({...loginData, email: e.target.value})}
                    className="pl-10"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm font-medium">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter your password"
                    value={loginData.password}
                    onChange={(e) => setLoginData({...loginData, password: e.target.value})}
                    className="pl-10"
                    required
                  />
                </div>
              </div>

              <div className="text-xs text-gray-500 bg-blue-50 p-3 rounded-lg">
                <p className="font-medium mb-2">Demo Credentials:</p>
                <div className="space-y-1">
                  <button 
                    type="button"
                    onClick={() => fillDemoCredentials('citizen')}
                    className="block hover:text-blue-600 transition-colors"
                  >
                    Citizen: john@example.com / password123
                  </button>
                  <button 
                    type="button"
                    onClick={() => fillDemoCredentials('worker')}
                    className="block hover:text-blue-600 transition-colors"
                  >
                    Worker: mike@work.com / worker123
                  </button>
                  <button 
                    type="button"
                    onClick={() => fillDemoCredentials('admin')}
                    className="block hover:text-blue-600 transition-colors"
                  >
                    Admin: admin@city.gov / admin123
                  </button>
                </div>
              </div>

              <Button 
                type="submit" 
                className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 transition-all duration-200"
              >
                {getRoleIcon(loginData.role)}
                Sign In as {loginData.role.charAt(0).toUpperCase() + loginData.role.slice(1)}
              </Button>

              <div className="text-center">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setIsRegistering(true)}
                  className="text-sm text-gray-600 hover:text-blue-600"
                >
                  <UserPlus className="w-4 h-4 mr-2" />
                  Need an account? Register here
                </Button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-sm font-medium">Full Name</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Enter your full name"
                  value={registerData.name}
                  onChange={(e) => setRegisterData({...registerData, name: e.target.value})}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="reg-email" className="text-sm font-medium">Email</Label>
                <Input
                  id="reg-email"
                  type="email"
                  placeholder="Enter your email"
                  value={registerData.email}
                  onChange={(e) => setRegisterData({...registerData, email: e.target.value})}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="reg-password" className="text-sm font-medium">Password</Label>
                <Input
                  id="reg-password"
                  type="password"
                  placeholder="Enter your password"
                  value={registerData.password}
                  onChange={(e) => setRegisterData({...registerData, password: e.target.value})}
                  required
                />
              </div>

              <Tabs 
                value={registerData.role} 
                onValueChange={(value) => setRegisterData({...registerData, role: value})}
                className="mb-4"
              >
                <TabsList className="grid w-full grid-cols-3 bg-gray-100">
                  <TabsTrigger value="citizen">Citizen</TabsTrigger>
                  <TabsTrigger value="worker">Worker</TabsTrigger>
                  <TabsTrigger value="admin">Admin</TabsTrigger>
                </TabsList>
              </Tabs>

              {registerData.role === 'worker' && (
                <div className="space-y-2">
                  <Label htmlFor="department" className="text-sm font-medium">Department</Label>
                  <select
                    id="department"
                    value={registerData.department_id}
                    onChange={(e) => setRegisterData({...registerData, department_id: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Select Department</option>
                    <option value="dept_1">Public Works</option>
                    <option value="dept_2">Sanitation</option>
                    <option value="dept_3">Water & Sewage</option>
                    <option value="dept_4">Parks & Recreation</option>
                  </select>
                </div>
              )}

              <Button 
                type="submit" 
                className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700"
              >
                <UserPlus className="w-4 h-4 mr-2" />
                Create Account
              </Button>

              <div className="text-center">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setIsRegistering(false)}
                  className="text-sm text-gray-600 hover:text-blue-600"
                >
                  Already have an account? Sign in
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Login;