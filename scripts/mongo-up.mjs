import { spawn } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import net from "node:net";
import path from "node:path";
import { MongoClient } from "mongodb";

const port = 27018;
const host = "127.0.0.1";
const dbpath = path.resolve(".data/mongo");
const mongod = "C:\\Program Files\\MongoDB\\Server\\8.0\\bin\\mongod.exe";

if (!existsSync(mongod)) {
  throw new Error(`mongod not found at ${mongod}. Install MongoDB Server first.`);
}

mkdirSync(dbpath, { recursive: true });

function portOpen() {
  return new Promise((resolve) => {
    const socket = net.connect({ host, port }, () => {
      socket.end();
      resolve(true);
    });
    socket.on("error", () => resolve(false));
  });
}

async function waitFor(check, label, attempts = 40) {
  for (let i = 0; i < attempts; i += 1) {
    if (await check()) return;
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`Timed out waiting for ${label}`);
}

if (!(await portOpen())) {
  const child = spawn(
    mongod,
    ["--port", String(port), "--dbpath", dbpath, "--replSet", "rs0", "--bind_ip", host],
    { detached: true, stdio: "ignore" },
  );
  child.unref();
  console.log(`Started mongod replica set rs0 on ${host}:${port}`);
} else {
  console.log(`mongod already listening on ${host}:${port}`);
}

await waitFor(portOpen, "MongoDB port");

const uri = `mongodb://${host}:${port}/?directConnection=true`;
const client = new MongoClient(uri);
await client.connect();
const admin = client.db("admin");

try {
  const status = await admin.command({ replSetGetStatus: 1 });
  console.log(`Replica set ready: ${status.set} (${status.myState === 1 ? "PRIMARY" : "state " + status.myState})`);
} catch {
  const result = await admin.command({
    replSetInitiate: {
      _id: "rs0",
      members: [{ _id: 0, host: `${host}:${port}` }],
    },
  });
  console.log("Replica set initiated", result.ok);
}

await waitFor(async () => {
  try {
    const status = await admin.command({ replSetGetStatus: 1 });
    return status.myState === 1;
  } catch {
    return false;
  }
}, "PRIMARY");

console.log("MongoDB PRIMARY is ready");
await client.close();
