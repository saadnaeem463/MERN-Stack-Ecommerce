const User = require('../model/user')
const bcrypt = require('bcrypt')

const initializeAdmin = async () => {
    try {
        const adminEmail = process.env.ADMIN_EMAIL
        const adminPassword = process.env.ADMIN_PASSWORD
        
        if (!adminEmail || !adminPassword) {
            console.log('Admin credentials not found in environment variables. Skipping admin creation.')
            return
        }
        
        const existingAdmin = await User.findOne({ email: adminEmail })
        
        if (!existingAdmin) {
            const hashedPassword = await bcrypt.hash(adminPassword, 12)
            const adminUser = new User({
                firstName: 'Admin',
                lastName: 'User',
                email: adminEmail,
                password: hashedPassword,
                address: {
                    houseNo: '123',
                    street: 'Admin Street',
                    city: 'Admin City',
                },
                role: 'admin'
            })
            await adminUser.save()
            console.log('Admin user created successfully')
        } else {
            console.log('Admin user already exists')
        }
    } catch (error) {
        console.error('Error initializing admin user:', error)
    }
}

module.exports = initializeAdmin
