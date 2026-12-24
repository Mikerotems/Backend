require("dotenv").config();

const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  const columns = await prisma.$queryRaw`
    SELECT table_name, column_name, data_type, is_nullable
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name IN (
        'Role', 'Invitation', 'Workspace', 'User',
        'Permission', '_PermissionToRole'
      )
    ORDER BY table_name, ordinal_position
  `;

  console.log("\n--- EXISTING TABLE STRUCTURES ---");
  console.table(columns);

  const constraints = await prisma.$queryRaw`
    SELECT table_name, constraint_name, constraint_type
    FROM information_schema.table_constraints
    WHERE table_schema = 'public'
      AND table_name IN ('Role', 'Invitation', 'Workspace')
    ORDER BY table_name, constraint_name
  `;

  console.log("\n--- EXISTING CONSTRAINTS ---");
  console.table(constraints);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
