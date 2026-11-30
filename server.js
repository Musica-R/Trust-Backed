import "dotenv/config";

import app from "./src/app.js";
import db from "./src/config/db.js";

const PORT = process.env.PORT || 5000;

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET is missing in .env");
}

app.listen(PORT, async () => {
  console.log("--------------------------------");
  console.log("Temple Gallery Backend Started");
  console.log(`Server: http://localhost:${PORT}`);

  // Tell us immediately if MySQL is not reachable / password is wrong
  try {
    await db.query("SELECT 1");
    console.log("MySQL: connected");
  } catch (error) {
    console.error("MySQL: NOT connected ->", error.message);
  }

  console.log("--------------------------------");
});