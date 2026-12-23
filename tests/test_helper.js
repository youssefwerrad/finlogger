// Import mongoose and MongoMemoryServer
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongoServer;

// Set up in-memory MongoDB before tests
before(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
});

// Clear collections before each test
beforeEach(async () => {
 const collections = mongoose.connection.collections;
 for (const key in collections) {
    await collections[key].deleteMany({});
 }
});

after(async () => {
 await mongoose.disconnect();
 if (mongoServer) {
   await mongoServer.stop();
 }
});
