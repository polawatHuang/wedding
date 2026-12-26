import { access } from "node:fs/promises";

await access("prisma/schema.prisma");
console.log("Database schema boundary checked");
