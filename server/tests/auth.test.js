const request = require("supertest");
const app = require("../app");
const { connectTestDB, clearDB, closeDB, registerUser, authHeader } = require("./helpers");

beforeAll(connectTestDB);
beforeEach(clearDB);
afterAll(closeDB);

describe("POST /api/auth/register", () => {
  it("creates an account and returns a token without the password", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ name: "Asha", email: "asha@example.com", password: "secret123" });

    expect(res.status).toBe(201);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user.email).toBe("asha@example.com");
    expect(res.body.user.password).toBeUndefined();
  });

  it("rejects a password shorter than 6 characters", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ name: "Asha", email: "asha@example.com", password: "123" });

    expect(res.status).toBe(400);
  });

  it("rejects a request with a missing field", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ email: "asha@example.com", password: "secret123" });

    expect(res.status).toBe(400);
  });

  it("rejects an email that is already registered, even with different capitals", async () => {
    const body = { name: "Asha", email: "asha@example.com", password: "secret123" };
    await request(app).post("/api/auth/register").send(body);

    const res = await request(app)
      .post("/api/auth/register")
      .send({ ...body, email: "ASHA@example.com" });

    expect(res.status).toBe(400);
  });
});

describe("POST /api/auth/login", () => {
  it("logs in with the right password", async () => {
    const { credentials } = await registerUser();

    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: credentials.email, password: credentials.password });

    expect(res.status).toBe(200);
    expect(res.body.token).toBeTruthy();
  });

  it("rejects a wrong password", async () => {
    const { credentials } = await registerUser();

    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: credentials.email, password: "wrong-password" });

    expect(res.status).toBe(401);
    expect(res.body.token).toBeUndefined();
  });

  it("gives the same answer for an email that does not exist", async () => {
    const { credentials } = await registerUser();

    const wrongPassword = await request(app)
      .post("/api/auth/login")
      .send({ email: credentials.email, password: "wrong-password" });
    const unknownEmail = await request(app)
      .post("/api/auth/login")
      .send({ email: "nobody@example.com", password: "secret123" });

    expect(unknownEmail.status).toBe(401);
    expect(unknownEmail.body.message).toBe(wrongPassword.body.message);
  });

  it("rejects non-text input instead of searching the database with it", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: { $ne: null }, password: "secret123" });

    expect(res.status).toBe(400);
  });
});

describe("GET /api/auth/me", () => {
  it("blocks a request without a token", async () => {
    const res = await request(app).get("/api/auth/me");
    expect(res.status).toBe(401);
  });

  it("blocks a fake token", async () => {
    const res = await request(app)
      .get("/api/auth/me")
      .set(authHeader("not-a-real-token"));
    expect(res.status).toBe(401);
  });

  it("returns the user when the token is valid", async () => {
    const { token, credentials } = await registerUser();

    const res = await request(app).get("/api/auth/me").set(authHeader(token));

    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe(credentials.email);
    expect(res.body.user.password).toBeUndefined();
  });
});