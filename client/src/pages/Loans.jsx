import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import API_URL from '../utils/Api';

function Loans() {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedLoan, setSelectedLoan] = useState(null);

  useEffect(() => {
    fetchLoans();
  }, []);

  const fetchLoans = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/loans/all`);
      console.log('Loan data:', response.data.loans); // Debug log to check data structure
      setLoans(response.data.loans);
    } catch (error) {
      setError('Failed to fetch loans');
      console.error('Error fetching loans:', error);
    } finally {
      setLoading(false);
    }
  };

  // Calculate stats from loans array
  const stats = {
    totalLoans: loans.length,
    activeLoans: loans.filter(loan => loan.status.toLowerCase() === 'approved').length,
    rejectedLoans: loans.filter(loan => loan.status.toLowerCase() === 'rejected').length,
    totalAmount: loans.reduce((sum, loan) => sum + parseFloat(loan.amount), 0)
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-red-600">{error}</div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Loans Overview</h1>
        <p className="text-gray-600">Manage and track all loan applications</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-sm font-medium text-gray-500">Total Loans</div>
          <div className="mt-2 text-3xl font-bold text-gray-800">{stats.totalLoans}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-sm font-medium text-gray-500">Active Loans</div>
          <div className="mt-2 text-3xl font-bold text-green-600">{stats.activeLoans}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-sm font-medium text-gray-500">Rejected Loans</div>
          <div className="mt-2 text-3xl font-bold text-red-600">{stats.rejectedLoans}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-sm font-medium text-gray-500">Total Amount</div>
          <div className="mt-2 text-3xl font-bold text-blue-600">{formatCurrency(stats.totalAmount)}</div>
        </div>
      </div>

      {/* Loans Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Gender
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loans.map((loan) => (
                <tr key={loan.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {loan.first_name} {loan.last_name}
                        </div>
                        <div className="text-sm text-gray-500">{loan.loan_reference}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatCurrency(loan.amount)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {loan.Gender}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(loan.status)}`}>
                      {loan.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button
                      onClick={() => setSelectedLoan(loan)}
                      className="text-blue-600 hover:text-blue-900"
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Updated Loan Details Modal */}
      {selectedLoan && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-900">Loan Details</h3>
              <button
                onClick={() => setSelectedLoan(null)}
                className="text-gray-400 hover:text-gray-500"
              >
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              {/* Personal Information */}
              <div className="col-span-2 bg-gray-50 p-4 rounded-lg">
                <h4 className="text-sm font-semibold text-gray-800 mb-3">Personal Information</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm font-medium text-gray-500">Full Name</div>
                    <div className="mt-1 text-sm text-gray-900">
                      {selectedLoan.first_name} {selectedLoan.last_name}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-500">Gender</div>
                    <div className="mt-1 text-sm text-gray-900">{selectedLoan.Gender}</div>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-500">Email</div>
                    <div className="mt-1 text-sm text-gray-900">{selectedLoan.email}</div>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-500">Phone</div>
                    <div className="mt-1 text-sm text-gray-900">{selectedLoan.phone_number}</div>
                  </div>
                </div>
              </div>

              {/* Loan Information */}
              <div className="col-span-2 bg-gray-50 p-4 rounded-lg">
                <h4 className="text-sm font-semibold text-gray-800 mb-3">Loan Information</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm font-medium text-gray-500">Reference Number</div>
                    <div className="mt-1 text-sm text-gray-900">{selectedLoan.loan_reference}</div>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-500">Amount</div>
                    <div className="mt-1 text-sm text-gray-900">{formatCurrency(selectedLoan.amount)}</div>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-500">Purpose</div>
                    <div className="mt-1 text-sm text-gray-900">{selectedLoan.purpose}</div>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-500">Duration (months)</div>
                    <div className="mt-1 text-sm text-gray-900">{selectedLoan.duration}</div>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-500">Interest Rate</div>
                    <div className="mt-1 text-sm text-gray-900">{selectedLoan.interest_rate}%</div>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-500">Monthly Payment</div>
                    <div className="mt-1 text-sm text-gray-900">{formatCurrency(selectedLoan.monthly_payment)}</div>
                  </div>
                </div>
              </div>

              {/* Status Information */}
              <div className="col-span-2 bg-gray-50 p-4 rounded-lg">
                <h4 className="text-sm font-semibold text-gray-800 mb-3">Status Information</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm font-medium text-gray-500">Status</div>
                    <div className="mt-1">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(selectedLoan.status)}`}>
                        {selectedLoan.status}
                      </span>
                    </div>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-500">Employment Status</div>
                    <div className="mt-1 text-sm text-gray-900">{selectedLoan.employment_status}</div>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-500">Monthly Income</div>
                    <div className="mt-1 text-sm text-gray-900">{formatCurrency(selectedLoan.monthly_income)}</div>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-500">Existing Loans</div>
                    <div className="mt-1 text-sm text-gray-900">{selectedLoan.existing_loans}</div>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-500">Application Date</div>
                    <div className="mt-1 text-sm text-gray-900">{formatDate(selectedLoan.application_date)}</div>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-500">Decision Date</div>
                    <div className="mt-1 text-sm text-gray-900">{formatDate(selectedLoan.decision_date)}</div>
                  </div>
                </div>
              </div>

              <div className="col-span-2 bg-gray-50 p-4 rounded-lg">
                <div className="text-sm font-medium text-gray-500">Decision Reason</div>
                <div className="mt-1 text-sm text-gray-900">{selectedLoan.decision_reason}</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Loans;