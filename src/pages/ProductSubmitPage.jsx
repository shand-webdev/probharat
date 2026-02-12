import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { submitProduct } from '../api/products';
import { ChevronLeft, ChevronRight, Check, X, Upload, Link as LinkIcon } from 'lucide-react';

const ProductSubmitPage = ({ onBack, onSubmit }) => {
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const totalSteps = 5;

  // Form state
  const [formData, setFormData] = useState({
    // Step 1: Product Type
    type: '',
    
    // Step 2: Basic Info
    name: '',
    tagline: '',
    websiteLink: '',
    thumbnailUrl: '',
    
    // Step 3: Details
    problemSolved: '',
    builderDecisions: '',
    category: '',
    techStack: [],
    
    // Step 4: Contact & Location
    city: '',
    contactWhatsapp: '',
    contactDiscord: '',
    contactEmail: '',
    needsBetaTesters: false,
    
    // Step 5: Media (optional)
    screenshots: ['', '', ''], // 3 screenshot URLs
    demoVideo: ''
  });

  const [techInput, setTechInput] = useState('');

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const addTechStack = (tech) => {
    if (tech.trim() && !formData.techStack.includes(tech.trim())) {
      updateField('techStack', [...formData.techStack, tech.trim()]);
      setTechInput('');
    }
  };

  const removeTechStack = (tech) => {
    updateField('techStack', formData.techStack.filter(t => t !== tech));
  };

  const updateScreenshot = (index, value) => {
    const newScreenshots = [...formData.screenshots];
    newScreenshots[index] = value;
    updateField('screenshots', newScreenshots);
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return formData.type !== '';
      case 2:
        return formData.name && formData.tagline && formData.websiteLink && formData.thumbnailUrl;
      case 3:
        return formData.problemSolved && formData.category && formData.techStack.length > 0;
      case 4:
        return formData.city && (formData.contactWhatsapp || formData.contactDiscord || formData.contactEmail);
      case 5:
        return true; // Media is optional
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (canProceed() && currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    if (!canProceed()) return;

    setSubmitting(true);

    try {
      const { data, error } = await submitProduct(formData, user.id);

      if (error) throw error;

      // Success!
      alert('🎉 Product submitted successfully! It will be reviewed by our team and you\'ll be notified once approved.');
      onBack(); // Go back to homepage
    } catch (error) {
      console.error('Error submitting product:', error);
      alert('Error submitting product: ' + error.message);
      setSubmitting(false);
    }
  };

  const productTypes = [
    { id: 'product', label: 'Product', icon: '📦', desc: 'A complete product or app' },
    { id: 'saas', label: 'SaaS', icon: '☁️', desc: 'Software as a Service' },
    { id: 'extension', label: 'Extension', icon: '🧩', desc: 'Browser or app extension' },
    { id: 'tool', label: 'Tool', icon: '🔧', desc: 'Developer or utility tool' },
    { id: 'open-source', label: 'Open Source', icon: '💻', desc: 'Open source project' }
  ];

  const categories = [
    'Government Tech',
    'Regional Language Apps',
    'Agricultural Tech',
    'Tier 2/3 Solutions',
    'Hyperlocal Services',
    'Digital India Tools',
    'EdTech',
    'Fintech',
    'HealthTech',
    'E-commerce'
  ];

  const cities = [
    'Bangalore',
    'Hyderabad',
    'Delhi NCR',
    'Mumbai',
    'Pune',
    'Chennai',
    'Kolkata',
    'Ahmedabad',
    'Surat',
    'Jaipur',
    'Indore',
    'Lucknow',
    'Other'
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <button 
            onClick={onBack}
            className="text-gray-600 hover:text-gray-900 flex items-center gap-2"
          >
            <X className="w-5 h-5" />
            Cancel
          </button>
          <h1 className="text-lg font-semibold text-gray-900">Submit Product</h1>
          <div className="w-20"></div> {/* Spacer for centering */}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-2">
            {[1, 2, 3, 4, 5].map((step) => (
              <div key={step} className="flex items-center flex-1">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                    step < currentStep
                      ? 'bg-green-500 text-white'
                      : step === currentStep
                      ? 'bg-orange-500 text-white'
                      : 'bg-gray-200 text-gray-500'
                  }`}
                >
                  {step < currentStep ? <Check className="w-4 h-4" /> : step}
                </div>
                {step < 5 && (
                  <div
                    className={`h-1 flex-1 mx-2 ${
                      step < currentStep ? 'bg-green-500' : 'bg-gray-200'
                    }`}
                  ></div>
                )}
              </div>
            ))}
          </div>
          <div className="text-center text-sm text-gray-600">
            Step {currentStep} of {totalSteps}
          </div>
        </div>
      </div>

      {/* Form Content */}
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
          
          {/* Step 1: Product Type */}
          {currentStep === 1 && (
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">What are you building?</h2>
              <p className="text-gray-600 mb-6">Select the type that best describes your product</p>
              
              <div className="space-y-3">
                {productTypes.map((type) => (
                  <button
                    key={type.id}
                    onClick={() => updateField('type', type.id)}
                    className={`w-full p-4 border-2 rounded-lg text-left transition-all ${
                      formData.type === type.id
                        ? 'border-orange-500 bg-orange-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{type.icon}</span>
                      <div>
                        <div className="font-semibold text-gray-900">{type.label}</div>
                        <div className="text-sm text-gray-600">{type.desc}</div>
                      </div>
                      {formData.type === type.id && (
                        <Check className="w-5 h-5 text-orange-500 ml-auto" />
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 2: Basic Info */}
          {currentStep === 2 && (
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Basic Information</h2>
              <p className="text-gray-600 mb-6">Tell us about your product</p>
              
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => updateField('name', e.target.value)}
                    placeholder="e.g., KisanConnect"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tagline * <span className="text-gray-500 font-normal">(max 60 characters)</span>
                  </label>
                  <input
                    type="text"
                    value={formData.tagline}
                    onChange={(e) => {
                      if (e.target.value.length <= 60) {
                        updateField('tagline', e.target.value);
                      }
                    }}
                    placeholder="One-line description of your product"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-orange-500"
                  />
                  <div className="text-right text-xs text-gray-500 mt-1">
                    {formData.tagline.length}/60
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Website / Demo Link *
                  </label>
                  <div className="relative">
                    <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="url"
                      value={formData.websiteLink}
                      onChange={(e) => updateField('websiteLink', e.target.value)}
                      placeholder="https://yourproduct.com"
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-orange-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Thumbnail Image URL *
                  </label>
                  <input
                    type="url"
                    value={formData.thumbnailUrl}
                    onChange={(e) => updateField('thumbnailUrl', e.target.value)}
                    placeholder="https://example.com/image.png"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-orange-500"
                  />
                  <p className="text-xs text-gray-500 mt-1">Recommended: 512x512px, PNG or JPG</p>
                  
                  {formData.thumbnailUrl && (
                    <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                      <p className="text-xs text-gray-600 mb-2">Preview:</p>
                      <img 
                        src={formData.thumbnailUrl} 
                        alt="Thumbnail preview"
                        className="w-24 h-24 object-cover rounded border border-gray-200"
                        onError={(e) => e.target.style.display = 'none'}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Details */}
          {currentStep === 3 && (
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Product Details</h2>
              <p className="text-gray-600 mb-6">Help people understand your product</p>
              
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    What problem does it solve? * <span className="text-gray-500 font-normal">(max 300 characters)</span>
                  </label>
                  <textarea
                    value={formData.problemSolved}
                    onChange={(e) => {
                      if (e.target.value.length <= 300) {
                        updateField('problemSolved', e.target.value);
                      }
                    }}
                    placeholder="Describe the problem your product solves..."
                    rows="4"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-orange-500 resize-none"
                  />
                  <div className="text-right text-xs text-gray-500 mt-1">
                    {formData.problemSolved.length}/300
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Builder Decisions <span className="text-gray-500 font-normal">(optional)</span>
                  </label>
                  <textarea
                    value={formData.builderDecisions}
                    onChange={(e) => updateField('builderDecisions', e.target.value)}
                    placeholder="Share key technical or design decisions you made (e.g., why you chose this tech stack, architecture decisions, challenges faced)"
                    rows="4"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-orange-500 resize-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category *
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => updateField('category', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-orange-500"
                  >
                    <option value="">Select a category</option>
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tech Stack * <span className="text-gray-500 font-normal">(add at least one)</span>
                  </label>
                  <div className="flex gap-2 mb-2">
                    <input
                      type="text"
                      value={techInput}
                      onChange={(e) => setTechInput(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addTechStack(techInput);
                        }
                      }}
                      placeholder="e.g., React"
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-orange-500"
                    />
                    <button
                      type="button"
                      onClick={() => addTechStack(techInput)}
                      className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
                    >
                      Add
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {formData.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm flex items-center gap-2"
                      >
                        {tech}
                        <button
                          onClick={() => removeTechStack(tech)}
                          className="hover:text-orange-900"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Contact & Location */}
          {currentStep === 4 && (
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Contact & Location</h2>
              <p className="text-gray-600 mb-6">How can people reach you?</p>
              
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    City *
                  </label>
                  <select
                    value={formData.city}
                    onChange={(e) => updateField('city', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-orange-500"
                  >
                    <option value="">Select your city</option>
                    {cities.map((city) => (
                      <option key={city} value={city}>{city}</option>
                    ))}
                  </select>
                </div>

                <div className="border-t border-gray-200 pt-5">
                  <p className="text-sm font-medium text-gray-700 mb-4">
                    Contact Methods * <span className="text-gray-500 font-normal">(at least one required)</span>
                  </p>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">WhatsApp Number</label>
                      <input
                        type="text"
                        value={formData.contactWhatsapp}
                        onChange={(e) => updateField('contactWhatsapp', e.target.value)}
                        placeholder="https://wa.me/919876543210"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-orange-500 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Discord</label>
                      <input
                        type="text"
                        value={formData.contactDiscord}
                        onChange={(e) => updateField('contactDiscord', e.target.value)}
                        placeholder="https://discord.gg/yourserver"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-orange-500 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Email</label>
                      <input
                        type="email"
                        value={formData.contactEmail}
                        onChange={(e) => updateField('contactEmail', e.target.value)}
                        placeholder="contact@yourproduct.com"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-orange-500 text-sm"
                      />
                    </div>
                  </div>
                </div>

                <div className="border-t border-gray-200 pt-5">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.needsBetaTesters}
                      onChange={(e) => updateField('needsBetaTesters', e.target.checked)}
                      className="mt-1 w-4 h-4 text-orange-500 border-gray-300 rounded focus:ring-orange-500"
                    />
                    <div>
                      <div className="font-medium text-gray-900">Looking for Beta Testers</div>
                      <div className="text-sm text-gray-600">Check this if you want early users to test your product</div>
                    </div>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* Step 5: Media (Optional) */}
          {currentStep === 5 && (
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Media</h2>
              <p className="text-gray-600 mb-6">Add screenshots and demo video (optional but recommended)</p>
              
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Screenshots <span className="text-gray-500 font-normal">(up to 3)</span>
                  </label>
                  {[0, 1, 2].map((index) => (
                    <div key={index} className="mb-3">
                      <input
                        type="url"
                        value={formData.screenshots[index]}
                        onChange={(e) => updateScreenshot(index, e.target.value)}
                        placeholder={`Screenshot ${index + 1} URL`}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-orange-500 text-sm"
                      />
                    </div>
                  ))}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Demo Video <span className="text-gray-500 font-normal">(YouTube or Loom)</span>
                  </label>
                  <input
                    type="url"
                    value={formData.demoVideo}
                    onChange={(e) => updateField('demoVideo', e.target.value)}
                    placeholder="https://youtube.com/watch?v=..."
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-orange-500"
                  />
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6">
                  <p className="text-sm text-blue-900 font-medium mb-1">📝 Ready to submit!</p>
                  <p className="text-sm text-blue-700">
                    Your product will be reviewed by our team before going live. You'll be notified via email once it's approved.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between mt-6">
          <button
            onClick={handlePrevious}
            disabled={currentStep === 1}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium ${
              currentStep === 1
                ? 'text-gray-400 cursor-not-allowed'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <ChevronLeft className="w-5 h-5" />
            Previous
          </button>

          {currentStep < totalSteps ? (
            <button
              onClick={handleNext}
              disabled={!canProceed()}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium ${
                canProceed()
                  ? 'bg-orange-500 text-white hover:bg-orange-600'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }`}
            >
              Next
              <ChevronRight className="w-5 h-5" />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={!canProceed() || submitting}
              className={`flex items-center gap-2 px-8 py-3 rounded-lg font-medium ${
                canProceed() && !submitting
                  ? 'bg-green-500 text-white hover:bg-green-600'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }`}
            >
              {submitting ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Submitting...
                </>
              ) : (
                <>
                  <Check className="w-5 h-5" />
                  Submit for Review
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductSubmitPage;