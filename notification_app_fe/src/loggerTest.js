import { Log } from "../../logging_middleware/logger.js";

export async function testLogging() {
  await Log(
    "frontend",
    "info",
    "component",
    "Frontend application started"
  );

  await Log(
    "frontend",
    "debug",
    "component",
    "Testing logging middleware"
  );
}