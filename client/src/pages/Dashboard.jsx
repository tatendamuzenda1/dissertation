import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Bar, Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from 'chart.js';
import API_URL from '../utils/Api';

// Register the necessary components
ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend);

function Dashboard() {
  const [loanSummary, setLoanSummary] = useState(null);
  const [demographics, setDemographics] = useState([]);
  const [loansByGender, setLoansByGender] = useState([]);
  const [loansByMonth, setLoansByMonth] = useState([]);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const loanSummaryResponse = await axios.get(`${API_URL}/reports/loan-summary`);
      const summary = loanSummaryResponse.data.summary;
      // Ensure totalAmount and averageLoanAmount are numbers
      summary.totalAmount = parseFloat(summary.totalAmount) || 0;
      summary.averageLoanAmount = parseFloat(summary.averageLoanAmount) || 0;
      setLoanSummary(summary);

      const demographicsResponse = await axios.get(`${API_URL}/reports/client-demographics`);
      setDemographics(demographicsResponse.data.demographics);

      const loansByGenderResponse = await axios.get(`${API_URL}/reports/approved-loans-by-gender`);
      setLoansByGender(loansByGenderResponse.data.report);

      const loansByMonthResponse = await axios.get(`${API_URL}/reports/loans-by-month`);
      setLoansByMonth(loansByMonthResponse.data.report);
    } catch (error) {
      console.error('Error fetching reports:', error);
    }
  };

  const renderLoanSummary = () => (
    <div className="bg-white rounded-lg shadow p-6 mb-6">
      <h2 className="text-xl font-bold text-gray-800 mb-4">Loan Summary</h2>
      {loanSummary && (
        <div className="grid grid-cols-2 gap-4">
          <div>Total Loans: {loanSummary.totalLoans}</div>
          <div>Total Amount: ${loanSummary.totalAmount.toFixed(2)}</div>
          <div>Approved Loans: {loanSummary.approvedLoans}</div>
          <div>Rejected Loans: {loanSummary.rejectedLoans}</div>
          <div>Average Loan Amount: ${loanSummary.averageLoanAmount.toFixed(2)}</div>
        </div>
      )}
    </div>
  );

  const renderDemographicsChart = () => {
    const labels = demographics.map(d => d.employment_status);
    const data = demographics.map(d => d.clientCount);

    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Client Demographics</h2>
        <Pie
          data={{
            labels,
            datasets: [{
              data,
              backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0'],
            }],
          }}
        />
      </div>
    );
  };

  const renderLoansByGenderChart = () => {
    const labels = loansByGender.map(l => l.gender);
    const data = loansByGender.map(l => l.approvedLoans);

    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Approved Loans by Gender</h2>
        <Pie
          data={{
            labels,
            datasets: [{
              data,
              backgroundColor: ['#FF6384', '#36A2EB'],
            }],
          }}
        />
      </div>
    );
  };

  const renderLoansByMonthChart = () => {
    const labels = loansByMonth.map(l => l.month);
    const data = loansByMonth.map(l => l.totalLoans);

    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Loans by Month</h2>
        <Bar
          data={{
            labels,
            datasets: [{
              label: 'Loans',
              data,
              backgroundColor: '#36A2EB',
            }],
          }}
          options={{
            scales: {
              x: { beginAtZero: true },
              y: { beginAtZero: true },
            },
          }}
        />
      </div>
    );
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Dashboard</h1>
      {renderLoanSummary()}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {renderDemographicsChart()}
        {renderLoansByGenderChart()}
        {renderLoansByMonthChart()}
      </div>
    </div>
  );
}

export default Dashboard;
