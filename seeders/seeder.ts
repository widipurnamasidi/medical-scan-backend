import initDB from "../src/database";

async function seed(): Promise<void> {
  const db = await initDB();

  await db.exec("DELETE FROM users; DELETE FROM groups;");

  const groupResult = await db.run(
    "INSERT INTO groups (name, description) VALUES (?, ?)",
    ["Poli Umum", "Unit pemeriksaan medis umum"],
  );

  await db.run(
    `INSERT INTO users (name, email, password, role, group_id, is_active)
     VALUES (?, ?, ?, ?, ?, ?), (?, ?, ?, ?, ?, ?)`,
    [
      "Admin",
      "admin@inventaris.com",
      "password123",
      "admin",
      null,
      1,
      "Staf Medis",
      "staf@inventaris.com",
      "password123",
      "staff",
      groupResult.lastID ?? null,
      1,
    ],
  );

  console.log("✅ Seeder TypeScript berhasil dijalankan!");
  await db.close();
}

seed().catch(console.error);
