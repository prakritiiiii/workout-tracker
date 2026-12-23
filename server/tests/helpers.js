const mongoose = require("mongoose");
const request = require("supertest");
const app = require("../app");

const connectTestDB = async () => {
  const uri = process.env.MONGO_URI_TEST;
  if (!uri) {
    throw new Error("MONGO_URI_TEST is missing from server/.env");
  }

  const dbName = new URL(uri).pathname.replace("/", "");
  if (!dbName.endsWith("_test")) {
    throw new Error("Refusing to run: the test database name must end with _test");
  }

  await mongoose.connect(uri);
};

const clearDB = async () => {
  const collections = mongoose.connection.collections;
  for (const name of Object.keys(collections)) {
    await collections[name].deleteMany({});
  }
};

const closeDB = async () => {
  await mongoose.disconnect();
};

let counter = 0;

// creates a fresh user and returns their token
const registerUser = async (name = "Test User") => {
  counter += 1;
  const credentials = {
    name,
    email: `user${counter}-${Date.now()}@example.com`,
    password: "secret123",
  };
  const res = await request(app).post("/api/auth/register").send(credentials);
  return { token: res.body.token, user: res.body.user, credentials };
};

const authHeader = (token) => ({ Authorization: `Bearer ${token}` });

module.exports = { connectTestDB, clearDB, closeDB, registerUser, authHeader };