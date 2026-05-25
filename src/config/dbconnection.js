const mongoose = require('mongoose')
const { DB_NAME } = require('../../constant')

const MONGO_URI = process.env.MONGODB_URI || process.env.MONGO_URI

const connectDB = async () => {
    try {
        const connectionInstance = await mongoose.connect(`${MONGO_URI}/${DB_NAME}`)
        console.log(`\n MongoDB connected !! DB HOST: ${connectionInstance.connection.host}`)
    } catch (error) {
        console.log('MONGODB connection FAILED', error)
        process.exit(1)
    }
}

module.exports = connectDB