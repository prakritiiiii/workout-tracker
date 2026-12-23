const request = require("supertest");
const app = require("../app");
const { connectTestDB, clearDB, closeDB, registerUser, authHeader } = require("./helpers");

beforeAll(connectTestDB);
beforeEach(clearDB);
afterAll(closeDB);

const createGoal = (token, data = { exercise: "Bench press", targetWeight: 60 }) =>
  request(app).post("/api/goals").set(authHeader(token)).send(data);

describe("goals API", () => {
  it("blocks access without a token", async () => {
    const res = await request(app).get("/api/goals");
    expect(res.status).toBe(401);
  });

  it("creates a goal and lists it", async () => {
    const { token } = await registerUser();

    const created = await createGoal(token);
    expect(created.status).toBe(201);
    expect(created.body.targetWeight).toBe(60);

    const list = await request(app).get("/api/goals").set(authHeader(token));
    expect(list.body).toHaveLength(1);
  });

  it("rejects a target below 1 kg", async () => {
    const { token } = await registerUser();

    const res = await createGoal(token, { exercise: "Squat", targetWeight: 0 });

    expect(res.status).toBe(400);
  });

  it("rejects a goal without an exercise name", async () => {
    const { token } = await registerUser();

    const res = await createGoal(token, { targetWeight: 50 });

    expect(res.status).toBe(400);
  });

  it("keeps goals private and stops others from deleting them", async () => {
    const userA = await registerUser("User A");
    const userB = await registerUser("User B");
    const created = await createGoal(userA.token);
    const id = created.body._id;

    const listB = await request(app).get("/api/goals").set(authHeader(userB.token));
    expect(listB.body).toHaveLength(0);

    const deleteByB = await request(app).delete(`/api/goals/${id}`).set(authHeader(userB.token));
    expect(deleteByB.status).toBe(404);

    const deleteByA = await request(app).delete(`/api/goals/${id}`).set(authHeader(userA.token));
    expect(deleteByA.status).toBe(200);
  });
});