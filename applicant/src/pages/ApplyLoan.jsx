import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import API_URL from '../utils/Api';
import ErrorModal from '../components/shared/ErrorModal';
import SuccessModal from '../components/shared/SuccessModal';

const ApplyLoan = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);

  const [formData, setFormData] = useState({
    // Basic Loan Details
    amount: '',
    purpose: '',
    duration: '',
    
    // Income & Employment
    primaryIncome: '',
    incomeFrequency: 'monthly', // monthly, weekly, daily
    employmentType: '',
    employmentDuration: '',
    additionalIncome: '',
    additionalIncomeSource: '',
    
    // Business Details (if self-employed)
    businessType: '',
    businessDuration: '',
    averageMonthlyRevenue: '',
    
    // Assets & Security
    ownsProperty: 'no',
    propertyType: '',
    propertyValue: '',
    hasVehicle: 'no',
    vehicleType: '',
    vehicleValue: '',
    
    // References & Community
    communityGroup: 'no', // part of savings group/community organization
    groupName: '',
    reference1Name: '',
    reference1Contact: '',
    reference1Relationship: '',
    reference2Name: '',
    reference2Contact: '',
    reference2Relationship: '',
    
    // Financial Behavior
    monthlyExpenses: '',
    hasSavings: 'no',
    savingsAmount: '',
    savingsFrequency: '',
    existingLoans: '0',
    
    // Mobile Money Usage
    usesMobileMoney: 'no',
    mobileMoneyProvider: '',
    avgMonthlyTransactions: '',
    
    // Additional Risk Factors
    hasInsurance: 'no',
    insuranceType: '',
    dependents: '0',
    
    // Location & Mobility
    residentialArea: '',
    residentialAreaType: '', // urban, suburban, rural
    timeAtCurrentAddress: '',
    previousAddresses: '',
    travelFrequency: '',
    primaryTransportMode: '',
    
    // Communication & Digital Footprint
    primaryPhoneNumber: '',
    backupPhoneNumber: '',
    averageDailyCalls: '',
    hasSmartphone: 'no',
    usesWhatsApp: 'no',
    usesSocialMedia: 'no',
    internetAccessFrequency: '',
    
    // Lifestyle & Stability
    maritalStatus: '',
    numberOfDependents: '',
    educationLevel: '',
    hasHealthInsurance: 'no',
    regularRemittances: 'no',
    remittanceAmount: '',
    remittanceFrequency: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const validateForm = () => {
    const requiredFields = {
      // Basic Loan Details (Step 1)
      amount: 'Loan Amount',
      purpose: 'Loan Purpose',
      duration: 'Loan Duration',
      
      // Income & Employment (Step 2)
      primaryIncome: 'Monthly Income',
      incomeFrequency: 'Income Frequency',
      employmentType: 'Type of Work',
      employmentDuration: 'Employment Duration',
      
      // Location & Communication (Step 4)
      residentialArea: 'Area of Residence',
      residentialAreaType: 'Type of Area',
      timeAtCurrentAddress: 'Time at Current Address',
      travelFrequency: 'Travel Frequency',
      averageDailyCalls: 'Average Daily Calls',
      internetAccessFrequency: 'Internet Access Frequency',
      hasSmartphone: 'Smartphone Ownership'
    };

    const emptyFields = [];

    // Check each required field
    Object.entries(requiredFields).forEach(([field, label]) => {
      if (!formData[field] || formData[field].toString().trim() === '') {
        emptyFields.push(label);
      }
    });

    // Conditional validations
    if (formData.communityGroup === 'yes' && !formData.groupName) {
      emptyFields.push('Group Name');
    }

    if (formData.regularRemittances === 'yes') {
      if (!formData.remittanceAmount) emptyFields.push('Remittance Amount');
      if (!formData.remittanceFrequency) emptyFields.push('Remittance Frequency');
    }

    // References are optional, but if started must be completed
    const reference1Fields = ['reference1Name', 'reference1Contact', 'reference1Relationship'];
    const reference2Fields = ['reference2Name', 'reference2Contact', 'reference2Relationship'];
    
    const hasPartialRef1 = reference1Fields.some(field => formData[field]) && 
      !reference1Fields.every(field => formData[field]);
    const hasPartialRef2 = reference2Fields.some(field => formData[field]) && 
      !reference2Fields.every(field => formData[field]);
    
    if (hasPartialRef1) {
      emptyFields.push('Please complete all fields for Reference 1 or leave all empty');
    }
    if (hasPartialRef2) {
      emptyFields.push('Please complete all fields for Reference 2 or leave all empty');
    }

    return emptyFields;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const emptyFields = validateForm();
    
    if (emptyFields.length > 0) {
      setError(`Please fill in the following required fields:\n${emptyFields.join('\n')}`);
      setShowErrorModal(true);
      return;
    }

    setIsLoading(true);
    setError('');
    setSuccessMessage('');

    try {
      // Only send required fields to API
      const payload = {
        amount: formData.amount,
        purpose: formData.purpose,
        duration: formData.duration,
        monthlyIncome: formData.primaryIncome,
        employmentStatus: user.employmentStatus || 'Employed',
        existingLoans: formData.existingLoans || '0',
        clientId: user.id
      };

      console.log('Full form data (for assessment):', formData);
      console.log('Payload sent to API:', payload);

      const response = await axios.post(`${API_URL}/loans/submit`, payload);
      setSuccessMessage(response.data.message || 'Loan application submitted successfully!');
      setShowSuccessModal(true);
      
      setTimeout(() => {
        navigate('/dashboard');
      }, 1500);
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to submit loan application';
      setError(errorMessage);
      setShowErrorModal(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNextStep = () => {
    setCurrentStep(step => step + 1);
  };

  const renderStep1 = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-gray-800">Basic Loan Information</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700">Loan Amount ($)</label>
          <input
            type="number"
            name="amount"
            value={formData.amount}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Duration (months)</label>
          <select
            name="duration"
            value={formData.duration}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
          >
            <option value="">Select Duration</option>
            <option value="3">3 months</option>
            <option value="6">6 months</option>
            <option value="12">12 months</option>
          </select>
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700">Purpose of Loan</label>
          <textarea
            name="purpose"
            value={formData.purpose}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
            rows="3"
          />
        </div>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-gray-800">Income & Employment</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700">Primary Income</label>
          <input
            type="number"
            name="primaryIncome"
            value={formData.primaryIncome}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Income Frequency</label>
          <select
            name="incomeFrequency"
            value={formData.incomeFrequency}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
          >
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Type of Work</label>
          <select
            name="employmentType"
            value={formData.employmentType}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
          >
            <option value="">Select Type</option>
            <option value="casual">Casual Worker</option>
            <option value="vendor">Market Vendor</option>
            <option value="farmer">Farmer</option>
            <option value="trader">Trader</option>
            <option value="artisan">Artisan/Craftsperson</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">How long in this work?</label>
          <input
            type="text"
            name="employmentDuration"
            value={formData.employmentDuration}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
            placeholder="e.g., 2 years"
          />
        </div>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-gray-800">Community & References</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Are you part of any savings group or community organization?
          </label>
          <select
            name="communityGroup"
            value={formData.communityGroup}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
          >
            <option value="no">No</option>
            <option value="yes">Yes</option>
          </select>
        </div>
        {formData.communityGroup === 'yes' && (
          <div>
            <label className="block text-sm font-medium text-gray-700">Group Name</label>
            <input
              type="text"
              name="groupName"
              value={formData.groupName}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
            />
          </div>
        )}
        <div className="md:col-span-2">
          <h4 className="text-md font-medium text-gray-700 mb-4">References</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Reference 1 */}
            <div className="space-y-4">
              <input
                type="text"
                name="reference1Name"
                placeholder="Reference 1 Name"
                value={formData.reference1Name}
                onChange={handleChange}
                className="block w-full rounded-md border border-gray-300 px-3 py-2"
              />
              <input
                type="text"
                name="reference1Contact"
                placeholder="Reference 1 Contact"
                value={formData.reference1Contact}
                onChange={handleChange}
                className="block w-full rounded-md border border-gray-300 px-3 py-2"
              />
              <input
                type="text"
                name="reference1Relationship"
                placeholder="Relationship"
                value={formData.reference1Relationship}
                onChange={handleChange}
                className="block w-full rounded-md border border-gray-300 px-3 py-2"
              />
            </div>
            {/* Reference 2 */}
            <div className="space-y-4">
              <input
                type="text"
                name="reference2Name"
                placeholder="Reference 2 Name"
                value={formData.reference2Name}
                onChange={handleChange}
                className="block w-full rounded-md border border-gray-300 px-3 py-2"
              />
              <input
                type="text"
                name="reference2Contact"
                placeholder="Reference 2 Contact"
                value={formData.reference2Contact}
                onChange={handleChange}
                className="block w-full rounded-md border border-gray-300 px-3 py-2"
              />
              <input
                type="text"
                name="reference2Relationship"
                placeholder="Relationship"
                value={formData.reference2Relationship}
                onChange={handleChange}
                className="block w-full rounded-md border border-gray-300 px-3 py-2"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderStep4 = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-gray-800">Location & Communication</h3>
      
      {/* Location Section */}
      <div className="space-y-6">
        <h4 className="text-md font-medium text-gray-700">Residential Information</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700">Area of Residence</label>
            <input
              type="text"
              name="residentialArea"
              value={formData.residentialArea}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
              placeholder="e.g., Harare CBD"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Type of Area</label>
            <select
              name="residentialAreaType"
              value={formData.residentialAreaType}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
            >
              <option value="">Select Area Type</option>
              <option value="urban">Urban</option>
              <option value="suburban">Suburban</option>
              <option value="rural">Rural</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Time at Current Address</label>
            <input
              type="text"
              name="timeAtCurrentAddress"
              value={formData.timeAtCurrentAddress}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
              placeholder="e.g., 2 years"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Travel Frequency</label>
            <select
              name="travelFrequency"
              value={formData.travelFrequency}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
            >
              <option value="">Select Frequency</option>
              <option value="rarely">Rarely (Few times a year)</option>
              <option value="sometimes">Sometimes (Monthly)</option>
              <option value="often">Often (Weekly)</option>
              <option value="veryOften">Very Often (Daily)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Communication Section */}
      <div className="space-y-6 mt-8">
        <h4 className="text-md font-medium text-gray-700">Communication & Digital Usage</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700">Average Daily Calls</label>
            <select
              name="averageDailyCalls"
              value={formData.averageDailyCalls}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
            >
              <option value="">Select Range</option>
              <option value="0-5">0-5 calls</option>
              <option value="6-10">6-10 calls</option>
              <option value="11-20">11-20 calls</option>
              <option value="20+">More than 20 calls</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Do you have a smartphone?</label>
            <select
              name="hasSmartphone"
              value={formData.hasSmartphone}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
            >
              <option value="no">No</option>
              <option value="yes">Yes</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Internet Access</label>
            <select
              name="internetAccessFrequency"
              value={formData.internetAccessFrequency}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
            >
              <option value="">Select Frequency</option>
              <option value="never">Never</option>
              <option value="rarely">Rarely</option>
              <option value="sometimes">Sometimes</option>
              <option value="daily">Daily</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Do you receive regular remittances?</label>
            <select
              name="regularRemittances"
              value={formData.regularRemittances}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
            >
              <option value="no">No</option>
              <option value="yes">Yes</option>
            </select>
          </div>

          {formData.regularRemittances === 'yes' && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700">Remittance Amount</label>
                <input
                  type="number"
                  name="remittanceAmount"
                  value={formData.remittanceAmount}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Remittance Frequency</label>
                <select
                  name="remittanceFrequency"
                  value={formData.remittanceFrequency}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
                >
                  <option value="">Select Frequency</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                  <option value="quarterly">Quarterly</option>
                  <option value="yearly">Yearly</option>
                </select>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white shadow-xl rounded-lg p-6">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-800">Alternative Credit Assessment</h2>
            <p className="text-gray-600 mt-2">Help us understand your creditworthiness better</p>
            
            {/* Add step indicator */}
            <div className="mt-4">
              <div className="flex justify-between">
                {[1, 2, 3, 4].map((step) => (
                  <div
                    key={step}
                    className={`w-1/4 h-2 rounded-full mx-1 ${
                      currentStep >= step ? 'bg-[#011325]' : 'bg-gray-200'
                    }`}
                  />
                ))}
              </div>
              <div className="text-sm text-gray-500 mt-2">
                Step {currentStep} of 4
              </div>
            </div>
          </div>

          <form onSubmit={(e) => e.preventDefault()} className="space-y-8">
            {currentStep === 1 && renderStep1()}
            {currentStep === 2 && renderStep2()}
            {currentStep === 3 && renderStep3()}
            {currentStep === 4 && renderStep4()}

            <div className="flex justify-between pt-4">
              {currentStep > 1 && (
                <button
                  type="button"
                  onClick={() => setCurrentStep(step => step - 1)}
                  className="bg-gray-200 text-gray-700 px-6 py-2 rounded-md hover:bg-gray-300"
                >
                  Previous
                </button>
              )}
              {currentStep < 4 ? (
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="bg-[#011325] text-white px-6 py-2 rounded-md hover:bg-[#011325]/90"
                >
                  Next
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={isLoading}
                  className="bg-[#011325] text-white px-6 py-2 rounded-md hover:bg-[#011325]/90 disabled:opacity-50"
                >
                  {isLoading ? 'Submitting...' : 'Submit Application'}
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      {/* Modals */}
      <ErrorModal
        isOpen={showErrorModal}
        message={error.split('\n').map((line, i) => (
          <div key={i} className="mb-2">
            {line}
          </div>
        ))}
        onClose={() => setShowErrorModal(false)}
      />
      
      <SuccessModal
        isOpen={showSuccessModal}
        message={successMessage}
        onClose={() => setShowSuccessModal(false)}
      />
    </div>
  );
};

export default ApplyLoan;