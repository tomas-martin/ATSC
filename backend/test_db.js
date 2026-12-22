import pool from './src/config/db.js';
import UserModel from './src/models/userModel.js';

async function testDatabase() {
  try {
    console.log('--- Database Connection Test ---');
    await pool.query('SELECT 1');
    const users = await UserModel.getAll();
    console.log(`Connected! Found ${users.length} users in table 'usuario'.`);
    if (users.length > 0) {
      console.log('Sample user:', users[0]);
    }
  } catch (error) {
    console.error('Test Failed:', error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

testDatabase();
