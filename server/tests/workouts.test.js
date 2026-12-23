const request = require("supertest");
const app = require("../app");
const { connectTestDB, clearDB, closeDB, registerUser, authHeader } = require("./helpers");

beforeAll(connectTestDB);
beforeEach(clearDB);
afterAll(closeDB);

const sampleWorkout = {
  title: "Chest day",
  date: "2026-12-20",
  exercises: [{ name: "Bench press", sets: 3, reps: 10, weight: 40 }],
  notes: "Felt strong",
};

const createWorkout = (token, data = sampleWorkout) =>
  request(app).post("/api/workouts").set(authHeader(token)).send(data);

describe("workouts API", () => {
  it("blocks access without a token", async () => {
    const res = await request(app).get("/api/workouts");
    expect(res.status).toBe(401);
  });

  it("creates a workout and lists it", async () => {
    const { token } = await registerUser();

    const created = await createWorkout(token);
    expect(created.status).toBe(201);
    expect(created.body.title).toBe("Chest day");

    const list = await request(app).get("/api/workouts").set(authHeader(token));
    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(1);
  });

  it("rejects a workout with no exercises", async () => {
    const { token } = await registerUser();

    const res = await createWorkout(token, { ...sampleWorkout, exercises: [] });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/at least one exercise/i);
  });

  it("rejects an exercise with zero sets", async () => {
    const { token } = await registerUser();

    const res = await createWorkout(token, {
      ...sampleWorkout,
      exercises: [{ name: "Squat", sets: 0, reps: 5, weight: 60 }],
    });

    expect(res.status).toBe(400);
  });

  it("only shows a user their own workouts", async () => {
    const userA = await registerUser("User A");
    const userB = await registerUser("User B");
    await createWorkout(userA.token);

    const list = await request(app).get("/api/workouts").set(authHeader(userB.token));

    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(0);
  });

  it("does not let another user read, edit or delete a workout", async () => {
    const userA = await registerUser("User A");
    const userB = await registerUser("User B");
    const created = await createWorkout(userA.token);
    const id = created.body._id;

    const read = await request(app).get(`/api/workouts/${id}`).set(authHeader(userB.token));
    const edit = await request(app)
      .put(`/api/workouts/${id}`)
      .set(authHeader(userB.token))
      .send({ title: "Hacked" });
    const remove = await request(app).delete(`/api/workouts/${id}`).set(authHeader(userB.token));

    expect(read.status).toBe(404);
    expect(edit.status).toBe(404);
    expect(remove.status).toBe(404);

    const stillThere = await request(app).get(`/api/workouts/${id}`).set(authHeader(userA.token));
    expect(stillThere.status).toBe(200);
    expect(stillThere.body.title).toBe("Chest day");
  });

  it("updates only the fields that are sent", async () => {
    const { token } = await registerUser();
    const created = await createWorkout(token);

    const res = await request(app)
      .put(`/api/workouts/${created.body._id}`)
      .set(authHeader(token))
      .send({ notes: "New note" });

    expect(res.status).toBe(200);
    expect(res.body.notes).toBe("New note");
    expect(res.body.title).toBe("Chest day");
  });

  it("deletes a workout", async () => {
    const { token } = await registerUser();
    const created = await createWorkout(token);
    const id = created.body._id;

    const removed = await request(app).delete(`/api/workouts/${id}`).set(authHeader(token));
    expect(removed.status).toBe(200);

    const after = await request(app).get(`/api/workouts/${id}`).set(authHeader(token));
    expect(after.status).toBe(404);
  });

  it("answers 404 for a badly formed id instead of crashing", async () => {
    const { token } = await registerUser();

    const res = await request(app).get("/api/workouts/123").set(authHeader(token));

    expect(res.status).toBe(404);
  });
});