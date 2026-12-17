import app from "./app.js";
import { connectToDatabase } from "./config/db.js";
import { env } from "./config/env.js";

async function startServer() {
  await connectToDatabase(env.MONGO_URI);

  app.listen(env.PORT, () => {
    console.info(`Server listening on port ${env.PORT}.`);
  });
}

startServer().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
