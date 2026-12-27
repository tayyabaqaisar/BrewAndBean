import { MongoClient } from 'mongodb'

const client = new MongoClient(process.env.MONGODB_URI || 'mongodb://localhost:27017/brewandbean', { serverSelectionTimeoutMS: 2000 })
const delay = milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds))

async function run() {
  await client.connect()
  const database = client.db(process.env.MONGO_DATABASE || 'brewandbean')
  const orders = database.collection('pickupOrders')
  console.log('Brew & Bean order worker is watching for orders.')

  while (true) {
    const order = await orders.findOneAndUpdate(
      { status: 'pending' },
      { $set: { status: 'accepted', processedAt: new Date() } },
      { sort: { createdAt: 1 }, returnDocument: 'after' },
    )
    if (order) console.log(`Accepted pickup order ${order._id}`)
    else await delay(3000)
  }
}

run().catch(error => { console.error('Order worker failed:', error); process.exit(1) })
process.on('SIGTERM', async () => { await client.close(); process.exit(0) })
