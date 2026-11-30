import mongoose from 'mongoose';
import dotenv from 'dotenv';
import UserModel from '../models/user-model.js';

dotenv.config();

const seedAdminUser = async () => {
    try {
        // Validate required environment variables
        if (!process.env.MONGO_URI ||
            !process.env.ADMIN_USERNAME ||
            !process.env.ADMIN_EMAIL ||
            !process.env.ADMIN_PASSWORD) {
            throw new Error('Missing required environment variables.');
        }

        // Connect to the database
        await mongoose.connect(process.env.MONGO_URI);

        // Check whether the account already exists
        const existingAdmin = await UserModel.findOne({
            email: process.env.ADMIN_EMAIL
        });

        if (existingAdmin) {
            console.log(
                `Account already exists with role: ${existingAdmin.role}`
            );
            return;
        }

        // Create the administrator account
        const adminUser = new UserModel({
            username: process.env.ADMIN_USERNAME,
            email: process.env.ADMIN_EMAIL,
            password: process.env.ADMIN_PASSWORD,
            role: 'admin'
        });

        await adminUser.save();

        console.log('Admin user seeded successfully');

    } catch (error) {
        console.error('Error seeding admin user:', error);
        process.exitCode = 1;

    } finally {
        await mongoose.connection.close();
    }
};

seedAdminUser();