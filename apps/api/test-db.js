const { PrismaClient } = require('@prisma/client');

async function testDatabase() {
    const prisma = new PrismaClient();
    
    try {
        console.log('Testing database connection...');
        
        // Check if any users exist
        const userCount = await prisma.user.count();
        console.log(`Users in database: ${userCount}`);
        
        if (userCount === 0) {
            console.log('No users found. Creating test user...');
            
            // Create a test user
            const testUser = await prisma.user.create({
                data: {
                    email: 'elliotduku@gmail.com',
                    username: 'Elijah',
                    passwordHash: 'test_hash',
                    firstName: 'Elijah',
                    lastName: 'Duku'
                }
            });
            
            console.log('Test user created:', testUser);
            
            // Create buyer role
            const buyerRole = await prisma.role.upsert({
                where: { name: 'buyer' },
                update: {},
                create: { name: 'buyer' }
            });
            
            // Assign buyer role to user
            await prisma.userRole.create({
                data: {
                    userId: testUser.id,
                    roleId: buyerRole.id
                }
            });
            
            console.log('User roles set up successfully');
        }
        
        // List all users
        const users = await prisma.user.findMany({
            include: {
                roles: {
                    include: {
                        role: true
                    }
                }
            }
        });
        
        console.log('All users:', users);
        
    } catch (error) {
        console.error('Database error:', error);
    } finally {
        await prisma.$disconnect();
    }
}

testDatabase();
