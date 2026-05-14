const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');
const authRoutes = require('./routes/authRoutes');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Invoice App API',
      version: '1.0.0',
      description: 'API for the Invoice App',
    },
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ['./src/routes/*.js'],
};

const swaggerDocs = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs));

// Global request logger
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api/auth', authRoutes);

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

app.get('/api/companies', async (req, res) => {
  try {
    const companies = await prisma.company.findMany();
    res.json(companies);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch companies' });
  }
});

app.post('/api/companies', async (req, res) => {
  try {
    const { name, address, gstin, bankAccountName, bankAccountNo, bankIFSC, bankName, bankBranch } = req.body;
    // We try to update if it exists (by finding one with the name), otherwise create
    // Since name isn't unique in schema, we will just create for simplicity, or find first
    let company = await prisma.company.findFirst({ where: { name } });
    if (company) {
      company = await prisma.company.update({
        where: { id: company.id },
        data: { address, gstin, bankAccountName, bankAccountNo, bankIFSC, bankName, bankBranch }
      });
    } else {
      company = await prisma.company.create({
        data: { name, address, gstin, bankAccountName, bankAccountNo, bankIFSC, bankName, bankBranch }
      });
    }
    res.json(company);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create/update company' });
  }
});

app.get('/api/customers', async (req, res) => {
  try {
    const customers = await prisma.customer.findMany();
    res.json(customers);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch customers' });
  }
});

app.post('/api/customers', async (req, res) => {
  try {
    const { name, email, phone, address, gstin } = req.body;
    // Find or create customer
    const customer = await prisma.customer.upsert({
      where: { name: name }, // Assuming name is unique enough for this simple upsert or just use create
      update: { email, phone, address, gstin },
      create: { name, email, phone, address, gstin }
    });
    res.json(customer);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create customer' });
  }
});

app.get('/api/quotations', async (req, res) => {
  try {
    const quotations = await prisma.quotation.findMany({
      include: { items: true, customer: true },
      orderBy: { createdAt: 'desc' }
    });
    res.json(quotations);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch quotations' });
  }
});

app.post('/api/quotations', async (req, res) => {
  try {
    const data = req.body;
    const quotation = await prisma.quotation.create({
      data: {
        number: data.id,
        customerId: data.clientId,
        projectName: data.projectName,
        amount: parseFloat(data.amount.replace(/[^0-9.]/g, '')),
        status: data.status,
        companyName: data.companyName,
        companyAddress: data.companyAddress,
        companyGSTIN: data.companyGSTIN,
        gstRate: data.gstRate,
        items: {
          create: data.items.map((item) => ({
            name: item.name,
            qty: item.qty,
            price: item.price,
            gstRate: item.gstRate
          }))
        }
      },
      include: { items: true, customer: true }
    });
    res.json(quotation);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create quotation' });
  }
});

app.put('/api/quotations/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const data = req.body;
    await prisma.quotationItem.deleteMany({ where: { quotationId: id } });
    const quotation = await prisma.quotation.update({
      where: { id: id },
      data: {
        projectName: data.projectName,
        amount: parseFloat(data.amount.replace(/[^0-9.]/g, '')),
        status: data.status,
        companyName: data.companyName,
        companyAddress: data.companyAddress,
        companyGSTIN: data.companyGSTIN,
        gstRate: data.gstRate,
        items: {
          create: data.items.map((item) => ({
            name: item.name,
            qty: item.qty,
            price: item.price,
            gstRate: item.gstRate
          }))
        }
      }
    });
    res.json(quotation);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update quotation' });
  }
});

app.get('/api/invoices', async (req, res) => {
  try {
    const invoices = await prisma.invoice.findMany({
      include: { items: true, customer: true },
      orderBy: { createdAt: 'desc' }
    });
    res.json(invoices);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch invoices' });
  }
});

app.post('/api/invoices', async (req, res) => {
  try {
    const data = req.body;
    const invoice = await prisma.invoice.create({
      data: {
        number: data.id,
        customerId: data.clientId,
        projectName: data.projectName,
        amount: parseFloat(data.amount.replace(/[^0-9.]/g, '')),
        status: data.status || 'Pending',
        companyName: data.companyName,
        companyAddress: data.companyAddress,
        companyGSTIN: data.companyGSTIN,
        gstRate: data.gstRate,
        items: {
          create: data.items.map((item) => ({
            name: item.name,
            qty: item.qty,
            price: item.price,
            gstRate: item.gstRate
          }))
        }
      },
      include: { items: true, customer: true }
    });
    res.json(invoice);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create invoice' });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
