import mongoose from 'mongoose';
import dotenv from 'dotenv';
import colors from 'colors';
import products from './data/data.js';
import User from './model/usermodel.js';
import Product from './model/product.js';
import Order from './model/order.js';
import connectDB from './config/data.js';

dotenv.config();

const importData = async () => {
  try {
    console.log('Connecting to database...'.cyan.inverse);
    await connectDB();
    console.log('Database connected.'.green.inverse);

    console.log('Clearing existing data...'.yellow);
    await Order.deleteMany();
    await Product.deleteMany();
    await User.deleteMany();
    console.log('Existing data cleared.'.green);

    // Create Admin User from .env
    const adminUser = {
      name: 'Admin User',
      email: process.env.ADMIN_EMAIL,
      password: process.env.ADMIN_PASSWORD,
      isAdmin: true,
    };

    console.log('Creating admin user...'.yellow);
    await User.create(adminUser);
    console.log('Admin user created.'.green);
    
    // Get admin user to associate with products
    const createdAdmin = await User.findOne({ email: process.env.ADMIN_EMAIL });

    const sampleProducts = products.map((product) => {
      return { ...product, user: createdAdmin._id };
    });

    console.log('Importing products...'.yellow);
    await Product.insertMany(sampleProducts);

    console.log('Data Imported!'.green.inverse);
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`.red.inverse);
    process.exit(1);
  }
};

const destroyData = async () => {
  try {
    console.log('Connecting to database...'.cyan.inverse);
    await connectDB();
    console.log('Database connected.'.green.inverse);
    
    console.log('Destroying data...'.yellow);
    await Order.deleteMany();
    await Product.deleteMany();
    await User.deleteMany();

    console.log('Data Destroyed!'.red.inverse);
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`.red.inverse);
    process.exit(1);
  }
};

if (process.argv[2] === '-d') {
  destroyData();
} else {
  importData();
}

