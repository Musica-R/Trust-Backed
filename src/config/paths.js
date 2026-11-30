import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Trust-backend/uploads  (same folder no matter where "node server.js" is run from)
export const UPLOAD_DIR = path.resolve(__dirname, "../../uploads");