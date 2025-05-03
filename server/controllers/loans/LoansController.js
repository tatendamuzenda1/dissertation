const { getConnection } = require('../../config/database');

// Helper function to generate a random decision
const getRandomDecision = () => {
  return Math.random() >= 0.5; // 50% chance of approval
};

// Helper function to generate a loan reference number
const generateLoanReference = () => {
  const prefix = 'LOAN';
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `${prefix}${timestamp}${random}`;
};

// Submit a new loan application
const submitLoan = async (req, res) => {
  const connection = await getConnection();
  try {
    const {
      amount,
      purpose,
      duration,
      monthlyIncome,
      employmentStatus,
      existingLoans,
      clientId
    } = req.body;
  console.log(req.body)
    const isApproved = getRandomDecision();
    const loanReference = generateLoanReference();
    const status = isApproved ? 'approved' : 'rejected';
    const decisionReason = isApproved 
      ? 'Loan approved based on provided information'
      : 'Loan rejected due to not meeting eligibility criteria';

    const baseRate = 10;
    const riskPremium = Math.floor(Math.random() * 5);
    const interestRate = baseRate + riskPremium;

    const totalAmount = amount * (1 + (interestRate / 100));
    const monthlyPayment = totalAmount / duration;

    const [result] = await connection.execute(
      `INSERT INTO loans (
        loan_reference, client_id, amount, purpose, duration,
        interest_rate, monthly_payment, status, decision_reason,
        monthly_income, employment_status, existing_loans,
        application_date, decision_date
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
      [
        loanReference, clientId, amount, purpose, duration,
        interestRate, monthlyPayment, status, decisionReason,
        monthlyIncome, employmentStatus, existingLoans
      ]
    );

    const [loanDetails] = await connection.execute(
      `SELECT l.*, c.first_name, c.last_name, c.email, c.phone_number
       FROM loans l
       JOIN clients c ON l.client_id = c.id
       WHERE l.id = ?`,
      [result.insertId]
    );

    res.status(201).json({
      message: `Loan application ${status}`,
      loan: loanDetails[0]
    });

  } catch (error) {
    console.error('Loan application error:', error);
    res.status(500).json({
      message: 'Server error while processing loan application',
      error: error.message
    });
  } finally {
    connection.release();
  }
};

// Get all loans
const getAllLoans = async (req, res) => {
  const connection = await getConnection();
  try {
    const [loans] = await connection.execute(
      `SELECT l.*, c.first_name,c.Gender, c.last_name, c.email, c.phone_number
       FROM loans l
       JOIN clients c ON l.client_id = c.id
       ORDER BY l.application_date DESC`
    );

    res.json({ loans });
  } catch (error) {
    console.error('Get loans error:', error);
    res.status(500).json({
      message: 'Server error while fetching loans',
      error: error.message
    });
  } finally {
    connection.release();
  }
};

// Get approved loans
const getApprovedLoans = async (req, res) => {
  const connection = await getConnection();
  try {
    const [loans] = await connection.execute(
      `SELECT l.*, c.first_name, c.last_name, c.email, c.phone_number
       FROM loans l
       JOIN clients c ON l.client_id = c.id
       WHERE l.status = 'approved'
       ORDER BY l.application_date DESC`
    );

    res.json({ loans });
  } catch (error) {
    console.error('Get approved loans error:', error);
    res.status(500).json({
      message: 'Server error while fetching approved loans',
      error: error.message
    });
  } finally {
    connection.release();
  }
};

// Get rejected loans
const getRejectedLoans = async (req, res) => {
  const connection = await getConnection();
  try {
    const [loans] = await connection.execute(
      `SELECT l.*, c.first_name, c.last_name, c.email, c.phone_number
       FROM loans l
       JOIN clients c ON l.client_id = c.id
       WHERE l.status = 'rejected'
       ORDER BY l.application_date DESC`
    );

    res.json({ loans });
  } catch (error) {
    console.error('Get rejected loans error:', error);
    res.status(500).json({
      message: 'Server error while fetching rejected loans',
      error: error.message
    });
  } finally {
    connection.release();
  }
};

// Get loan by ID
const getLoanById = async (req, res) => {
  const connection = await getConnection();
  try {
    const { id } = req.params;

    const [loans] = await connection.execute(
      `SELECT 
        l.*,
        c.first_name,
        c.last_name,
        c.email,
        c.phone_number
      FROM loans l
      JOIN clients c ON l.client_id = c.id
      WHERE l.id = ?`,
      [id]
    );

    if (loans.length === 0) {
      return res.status(404).json({
        message: 'Loan not found'
      });
    }

    res.json({ loan: loans[0] });

  } catch (error) {
    console.error('Get loan error:', error);
    res.status(500).json({
      message: 'Server error while fetching loan details',
      error: error.message
    });
  } finally {
    connection.release();
  }
};

// Get client's loans with summary
const getClientLoans = async (req, res) => {
  const connection = await getConnection();
  try {
    const { clientId } = req.params;

    const [loans] = await connection.execute(
      `SELECT l.*, c.first_name, c.last_name, c.email, c.phone_number
       FROM loans l
       JOIN clients c ON l.client_id = c.id
       WHERE l.client_id = ?
       ORDER BY l.application_date DESC`,
      [clientId]
    );

    // Calculate summary
    const summary = {
      totalLoans: loans.length,
      activeLoans: loans.filter(loan => loan.status === 'approved').length,
      rejectedLoans: loans.filter(loan => loan.status === 'rejected').length,
      totalAmount: loans.reduce((sum, loan) => sum + parseFloat(loan.amount), 0)
    };

    res.json({ loans, summary });

  } catch (error) {
    console.error('Get client loans error:', error);
    res.status(500).json({
      message: 'Server error while fetching client loans',
      error: error.message
    });
  } finally {
    connection.release();
  }
};

module.exports = {
  submitLoan,
  getAllLoans,
  getApprovedLoans,
  getRejectedLoans,
  getLoanById,
  getClientLoans
};
