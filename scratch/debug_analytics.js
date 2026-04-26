const mongoose = require('mongoose');
const Finance = require('../src/models/finance.model');
require('dotenv').config();

async function debugAnalytics() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/finance-dashboard');
  console.log('Connected to DB');

  const allRecords = await Finance.find({});
  console.log('Total records in DB:', allRecords.length);
  if (allRecords.length > 0) {
    console.log('Sample record:', JSON.stringify(allRecords[0], null, 2));
  }

  const userId = allRecords.length > 0 ? allRecords[0].userId : null;
  if (!userId) {
    console.log('No user records found.');
    process.exit(0);
  }

  console.log('Testing aggregation for userId:', userId);

  const allExpenses = await Finance.find({ type: 'expense' });
  console.log('Total expense records in DB:', allExpenses.length);
  if (allExpenses.length > 0) {
    console.log('Expense records:', JSON.stringify(allExpenses, null, 2));
  }

  const testMatch = await Finance.aggregate([
    { $match: { userId: new mongoose.Types.ObjectId(userId), type: 'expense' } }
  ]);
  console.log('Records matching userId and type=expense:', testMatch.length);

  await mongoose.disconnect();
}

debugAnalytics().catch(console.error);
