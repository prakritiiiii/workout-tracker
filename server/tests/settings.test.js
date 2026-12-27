const request = require("supertest");
const app = require("../app");
const { connectTestDB, clearDB, closeDB, registerUser, authHeader } = require("./helpers");

beforeAll(connectTestDB);
beforeEach(clearDB);
afterAll(closeDB);

const update = (token, body) =>
  request(app).put("/api/settings").set(authHeader(token)).send(body);

describe("settings API", () => {
  it("blocks access without a token", async () => {
    const res = await request(app).put("/api/settings").send({ weightUnit: "lbs" });
    expect(res.status).toBe(401);
  });

  it("gives new users the default settings", async () => {
    const { user } = await registerUser();

    expect(user.settings).toMatchObject({
      weightUnit: "kg",
      lengthUnit: "cm",
      distanceUnit: "km",
      restTimerSeconds: 90,
      onboardingDone: false,
    });
  });

  it("saves valid changes and keeps the other settings", async () => {
    const { token } = await registerUser();

    const res = await update(token, {
      weightUnit: "lbs",
      startingBodyWeightKg: 70,
      onboardingDone: true,
    });

    expect(res.status).toBe(200);
    expect(res.body.user.settings.weightUnit).toBe("lbs");
    expect(res.body.user.settings.startingBodyWeightKg).toBe(70);
    expect(res.body.user.settings.onboardingDone).toBe(true);
    expect(res.body.user.settings.distanceUnit).toBe("km");
  });

  it("can clear the starting body weight", async () => {
    const { token } = await registerUser();
    await update(token, { startingBodyWeightKg: 70 });

    const res = await update(token, { startingBodyWeightKg: null });

    expect(res.status).toBe(200);
    expect(res.body.user.settings.startingBodyWeightKg).toBeNull();
  });

  it("rejects an unknown unit", async () => {
    const { token } = await registerUser();
    const res = await update(token, { weightUnit: "stones" });
    expect(res.status).toBe(400);
  });

  it("rejects an object where a unit is expected", async () => {
    const { token } = await registerUser();
    const res = await update(token, { weightUnit: { $ne: "kg" } });
    expect(res.status).toBe(400);
  });

  it("rejects a rest timer outside 0 to 600 seconds", async () => {
    const { token } = await registerUser();

    const tooLong = await update(token, { restTimerSeconds: 5000 });
    const notWhole = await update(token, { restTimerSeconds: 30.5 });

    expect(tooLong.status).toBe(400);
    expect(notWhole.status).toBe(400);
  });

  it("rejects a body weight that makes no sense", async () => {
    const { token } = await registerUser();
    const res = await update(token, { startingBodyWeightKg: 5 });
    expect(res.status).toBe(400);
  });

  it("rejects an empty update", async () => {
    const { token } = await registerUser();
    const res = await update(token, {});
    expect(res.status).toBe(400);
  });

  it("ignores fields it does not own, such as the email", async () => {
    const { token, credentials } = await registerUser();

    const res = await update(token, { email: "hacker@example.com", weightUnit: "lbs" });
    expect(res.status).toBe(200);

    const me = await request(app).get("/api/auth/me").set(authHeader(token));
    expect(me.body.user.email).toBe(credentials.email);
  });
});