import mongoose from "mongoose";

const MAX_ATTEMPTS = 5;
const RETRY_DELAY_MS = 1000;

const delay = (milliseconds) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

export async function connectToDatabase(uri) {
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    try {
      await mongoose.connect(uri);
      console.info("Connected to MongoDB.");
      return mongoose.connection;
    } catch (error) {
      console.error(
        `MongoDB connection attempt ${attempt}/${MAX_ATTEMPTS} failed (${error.name}).`,
      );

      if (attempt === MAX_ATTEMPTS) {
        throw new Error(
          `Could not connect to MongoDB after ${MAX_ATTEMPTS} attempts.`,
          { cause: error },
        );
      }

      await delay(RETRY_DELAY_MS * attempt);
    }
  }
}
