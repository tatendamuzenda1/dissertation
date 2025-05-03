const express = require('express');
const router = express.Router();
const {authenticate} = require('../middleware/auth');
const LoansController = require('../controllers/loans/LoansController');

/**
 * @swagger
 * components:
 *   schemas:
 *     Loan:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *         loan_reference:
 *           type: string
 *         client_id:
 *           type: integer
 *         amount:
 *           type: string
 *         purpose:
 *           type: string
 *         duration:
 *           type: integer
 *         interest_rate:
 *           type: string
 *         monthly_payment:
 *           type: string
 *         status:
 *           type: string
 *           enum: [approved, rejected]
 *         decision_reason:
 *           type: string
 *         monthly_income:
 *           type: string
 *         employment_status:
 *           type: string
 *         existing_loans:
 *           type: integer
 *         application_date:
 *           type: string
 *           format: date-time
 *         decision_date:
 *           type: string
 *           format: date-time
 */

/**
 * @swagger
 * /api/loans/submit:
 *   post:
 *     summary: Submit a new loan application
 *     tags: [Loans]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - amount
 *               - purpose
 *               - duration
 *             properties:
 *               amount:
 *                 type: number
 *               purpose:
 *                 type: string
 *               duration:
 *                 type: integer
 *               monthlyIncome:
 *                 type: number
 *               employmentStatus:
 *                 type: string
 *               existingLoans:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Loan application submitted successfully
 */
router.post('/submit', authenticate, LoansController.submitLoan);

/**
 * @swagger
 * /api/loans/client/{clientId}:
 *   get:
 *     summary: Get all loans for a specific client
 *     tags: [Loans]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: clientId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: List of client's loans with summary
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 loans:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Loan'
 *                 summary:
 *                   type: object
 *                   properties:
 *                     totalLoans:
 *                       type: integer
 *                     activeLoans:
 *                       type: integer
 *                     rejectedLoans:
 *                       type: integer
 *                     totalAmount:
 *                       type: number
 */
router.get('/client/:clientId', authenticate, LoansController.getClientLoans);

/**
 * @swagger
 * /api/loans/all:
 *   get:
 *     summary: Get all loans
 *     tags: [Loans]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of all loans
 */
router.get('/all', authenticate, LoansController.getAllLoans);

/**
 * @swagger
 * /api/loans/approved:
 *   get:
 *     summary: Get approved loans
 *     tags: [Loans]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of approved loans
 */
router.get('/approved', authenticate, LoansController.getApprovedLoans);

/**
 * @swagger
 * /api/loans/rejected:
 *   get:
 *     summary: Get rejected loans
 *     tags: [Loans]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of rejected loans
 */
router.get('/rejected', authenticate, LoansController.getRejectedLoans);

/**
 * @swagger
 * /api/loans/{id}:
 *   get:
 *     summary: Get specific loan by ID
 *     tags: [Loans]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Loan details
 *       404:
 *         description: Loan not found
 */
router.get('/:id', authenticate, LoansController.getLoanById);

module.exports = router; 