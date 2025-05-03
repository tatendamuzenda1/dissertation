import React, { useState, useEffect } from 'react';
import axios from 'axios';
import API_URL from '../utils/Api';

function Clients() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedClient, setSelectedClient] = useState(null);

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/loan-clients/all`);
      setClients(response.data.clients);
    } catch (error) {
      setError('Failed to fetch clients');
      console.error('Error fetching clients:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDisable = (clientId) => {
    // Implement disable functionality here
    console.log(`Disable client with ID: ${clientId}`);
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
      <h1 className="text-2xl font-bold text-gray-800 mb-4">Clients</h1>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Phone Number
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {clients.map((client) => (
                <tr key={client.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {client.first_name} {client.last_name}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {client.email}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {client.phone_number}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <button
                      onClick={() => setSelectedClient(client)}
                      className="text-blue-600 hover:text-blue-900 mr-4"
                    >
                      View Details
                    </button>
                    <button
                      onClick={() => handleDisable(client.id)}
                      className="text-red-600 hover:text-red-900"
                    >
                      Disable
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Client Details Modal */}
      {selectedClient && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-900">Client Details</h3>
              <button
                onClick={() => setSelectedClient(null)}
                className="text-gray-400 hover:text-gray-500"
              >
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-sm font-medium text-gray-500">Full Name</div>
                <div className="mt-1 text-sm text-gray-900">
                  {selectedClient.first_name} {selectedClient.last_name}
                </div>
              </div>
              <div>
                <div className="text-sm font-medium text-gray-500">Email</div>
                <div className="mt-1 text-sm text-gray-900">{selectedClient.email}</div>
              </div>
              <div>
                <div className="text-sm font-medium text-gray-500">Phone Number</div>
                <div className="mt-1 text-sm text-gray-900">{selectedClient.phone_number}</div>
              </div>
              <div>
                <div className="text-sm font-medium text-gray-500">Address</div>
                <div className="mt-1 text-sm text-gray-900">
                  {`${selectedClient.address_street}, ${selectedClient.address_city}, ${selectedClient.address_state}, ${selectedClient.address_zip_code}, ${selectedClient.address_country}`}
                </div>
              </div>
              <div>
                <div className="text-sm font-medium text-gray-500">Employment Status</div>
                <div className="mt-1 text-sm text-gray-900">{selectedClient.employment_status}</div>
              </div>
              <div>
                <div className="text-sm font-medium text-gray-500">Monthly Income</div>
                <div className="mt-1 text-sm text-gray-900">{parseFloat(selectedClient.monthly_income).toFixed(2)}</div>
              </div>
              <div>
                <div className="text-sm font-medium text-gray-500">Date of Birth</div>
                <div className="mt-1 text-sm text-gray-900">{new Date(selectedClient.date_of_birth).toLocaleDateString()}</div>
              </div>
              <div>
                <div className="text-sm font-medium text-gray-500">Created At</div>
                <div className="mt-1 text-sm text-gray-900">{new Date(selectedClient.created_at).toLocaleDateString()}</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Clients;
