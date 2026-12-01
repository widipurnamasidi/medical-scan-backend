import dotenv from "dotenv";
dotenv.config();

import app from "./app";

const PORT = Number(process.env.PORT) || 5600;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server TypeScript berjalan di http://localhost:${PORT}`);
});
