const request = require("supertest");
const app = require("../app");
const Exercise = require("../models/Exercise");
const { nameToKey } = require("../utils/exerciseOptions");
const { connectTestDB, clearDB, closeDB, registerUser, authHeader } = require("./helpers");

beforeAll(connectTestDB);
beforeEach(clearDB);
afterAll(closeDB);

const makeBuiltIn = (name = "Bench Press") =>
  Exercise.create({
    name,
    nameKey: nameToKey(name),
    muscleGroup: "chest",
    equipment: "barbell",
    type: "weight_reps",
    user: null,
  });

const sample = {
  name: "Cable Pullover",
  muscleGroup: "back",
  equipment: "cable",
  type: "weight_reps",
  instructions: "Pull the rope down in an arc.",
};

const create = (token, body = sample) =>
  request(app).post("/api/exercises").set(authHeader(token)).send(body);

describe("exercises API", () => {
  it("blocks access without a token", async () => {
    const res = await request(app).get("/api/exercises");
    expect(res.status).toBe(401);
  });

  it("lists built-in exercises and your own, but not other people's", async () => {
    await makeBuiltIn();
    const userA = await registerUser("User A");
    const userB = await registerUser("User B");
    await create(userA.token);

    const listA = await request(app).get("/api/exercises").set(authHeader(userA.token));
    const listB = await request(app).get("/api/exercises").set(authHeader(userB.token));

    expect(listA.body).toHaveLength(2);
    expect(listB.body).toHaveLength(1);
    expect(listB.body[0].name).toBe("Bench Press");
  });

  it("creates a custom exercise", async () => {
    const { token } = await registerUser();

    const res = await create(token);

    expect(res.status).toBe(201);
    expect(res.body.name).toBe("Cable Pullover");
    expect(res.body.user).toBeTruthy();
  });

  it("rejects a missing name, a wrong muscle group and a wrong type", async () => {
    const { token } = await registerUser();

    const noName = await create(token, { ...sample, name: "   " });
    const badMuscle = await create(token, { ...sample, muscleGroup: "elbows" });
    const badType = await create(token, { ...sample, type: { $ne: "x" } });

    expect(noName.status).toBe(400);
    expect(badMuscle.status).toBe(400);
    expect(badType.status).toBe(400);
  });

  it("rejects a name that already exists, ignoring capitals and spaces", async () => {
    await makeBuiltIn("Bench Press");
    const { token } = await registerUser();

    const sameAsBuiltIn = await create(token, { ...sample, name: "  bench   PRESS " });
    await create(token);
    const sameAsOwn = await create(token, { ...sample, name: "CABLE pullover" });

    expect(sameAsBuiltIn.status).toBe(400);
    expect(sameAsOwn.status).toBe(400);
  });

  it("lets two people use the same custom name", async () => {
    const userA = await registerUser("User A");
    const userB = await registerUser("User B");

    const first = await create(userA.token);
    const second = await create(userB.token);

    expect(first.status).toBe(201);
    expect(second.status).toBe(201);
  });

  it("updates your own exercise", async () => {
    const { token } = await registerUser();
    const created = await create(token);

    const res = await request(app)
      .put(`/api/exercises/${created.body._id}`)
      .set(authHeader(token))
      .send({ ...sample, name: "Straight-Arm Pulldown" });

    expect(res.status).toBe(200);
    expect(res.body.name).toBe("Straight-Arm Pulldown");
  });

  it("does not let anyone change or delete a built-in exercise", async () => {
    const builtIn = await makeBuiltIn();
    const { token } = await registerUser();

    const edit = await request(app)
      .put(`/api/exercises/${builtIn._id}`)
      .set(authHeader(token))
      .send(sample);
    const remove = await request(app)
      .delete(`/api/exercises/${builtIn._id}`)
      .set(authHeader(token));

    expect(edit.status).toBe(404);
    expect(remove.status).toBe(404);
  });

  it("does not let another user change or delete your exercise", async () => {
    const userA = await registerUser("User A");
    const userB = await registerUser("User B");
    const created = await create(userA.token);
    const id = created.body._id;

    const edit = await request(app)
      .put(`/api/exercises/${id}`)
      .set(authHeader(userB.token))
      .send(sample);
    const remove = await request(app)
      .delete(`/api/exercises/${id}`)
      .set(authHeader(userB.token));

    expect(edit.status).toBe(404);
    expect(remove.status).toBe(404);
  });

  it("deletes your own exercise and answers 404 for a bad id", async () => {
    const { token } = await registerUser();
    const created = await create(token);

    const removed = await request(app)
      .delete(`/api/exercises/${created.body._id}`)
      .set(authHeader(token));
    const badId = await request(app).delete("/api/exercises/123").set(authHeader(token));

    expect(removed.status).toBe(200);
    expect(badId.status).toBe(404);
  });
});