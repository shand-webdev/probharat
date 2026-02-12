import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { User, MapPin, Check, AlertCircle } from 'lucide-react';

const ProfileSetupPage = ({ onComplete }) => {
  const { user, completeProfileSetup } = useAuth();
  
  const [formData, setFormData] = useState({
    username: '',
    name: user?.user_metadata?.full_name || user?.user_metadata?.name || '',
    city: ''
  });

  const [usernameAvailable, setUsernameAvailable] = useState(null);
  const [checkingUsername, setCheckingUsername] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const cities = [
    'Bangalore', 'Hyderabad', 'Delhi NCR', 'Mumbai', 'Pune', 'Chennai',
    'Kolkata', 'Ahmedabad', 'Surat', 'Jaipur', 'Indore', 'Lucknow',
    'Kochi', 'Chandigarh', 'Visakhapatnam', 'Coimbatore', 'Other'
  ];

  const checkUsername = async (value) => {
    if (value.length < 3) {
      setUsernameAvailable(null);
      return;
    }

    if (!/^[a-z0-9_]+$/.test(value)) {
      setUsernameAvailable(false);
      setError('Username can only contain lowercase letters, numbers, and underscores');
      return;
    }

    setCheckingUsername(true);
    setError('');

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('username')
        .eq('username', value)
        .single();

      if (error && error.code === 'PGRST116') {
        setUsernameAvailable(true);
      } else {
        setUsernameAvailable(false);
        setError('Username already taken');
      }
    } catch (err) {
      console.error('Error checking username:', err);
    } finally {
      setCheckingUsername(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!usernameAvailable) {
      setError('Please choose an available username');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const { error } = await completeProfileSetup(
        formData.username,
        formData.name,
        formData.city
      );

      if (error) throw error;

      // Success! Profile created
      onComplete();
    } catch (err) {
      console.error('Error creating profile:', err);
      setError(err.message || 'Failed to create profile');
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 to-white flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl mb-4">
            <span className="text-white text-2xl font-bold">DS</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Complete Your Profile</h1>
          <p className="text-gray-600">Just one more step to get started!</p>
        </div>

        {/* Setup Card */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8">
          
          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          {/* Welcome Message */}
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">
              👋 Welcome! We need a few details to complete your profile.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Username */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Username *
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={formData.username}
                  onChange={(e) => {
                    const value = e.target.value.toLowerCase();
                    setFormData(prev => ({ ...prev, username: value }));
                    if (value.length >= 3) {
                      checkUsername(value);
                    } else {
                      setUsernameAvailable(null);
                    }
                  }}
                  placeholder="yourname"
                  required
                  minLength={3}
                  maxLength={30}
                  className={`w-full pl-10 pr-10 py-3 border rounded-lg focus:outline-none ${
                    usernameAvailable === true
                      ? 'border-green-500 focus:border-green-500'
                      : usernameAvailable === false
                      ? 'border-red-500 focus:border-red-500'
                      : 'border-gray-300 focus:border-orange-500'
                  }`}
                />
                {checkingUsername && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    <div className="w-5 h-5 border-2 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
                  </div>
                )}
                {usernameAvailable === true && !checkingUsername && (
                  <Check className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-green-500" />
                )}
                {usernameAvailable === false && !checkingUsername && (
                  <AlertCircle className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-red-500" />
                )}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Lowercase letters, numbers, and underscores only
              </p>
            </div>

            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Full Name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Your full name"
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-orange-500"
              />
            </div>

            {/* City */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                City *
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <select
                  value={formData.city}
                  onChange={(e) => setFormData(prev => ({ ...prev, city: e.target.value }))}
                  required
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-orange-500 appearance-none"
                >
                  <option value="">Select your city</option>
                  {cities.map((city) => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Email (Read-only) */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <input
                type="email"
                value={user?.email || ''}
                disabled
                className="w-full px-4 py-3 border border-gray-200 rounded-lg bg-gray-50 text-gray-600"
              />
              <p className="text-xs text-gray-500 mt-1">From your Google account</p>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting || !usernameAvailable}
              className={`w-full py-3 rounded-lg font-semibold transition-all ${
                usernameAvailable && !submitting
                  ? 'bg-gradient-to-r from-orange-500 to-red-600 text-white hover:shadow-lg'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }`}
            >
              {submitting ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Creating profile...
                </div>
              ) : (
                'Complete Setup'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProfileSetupPage;