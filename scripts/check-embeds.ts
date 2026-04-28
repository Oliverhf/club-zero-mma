import { runEmbedHealthBatch } from "../src/lib/embed-health-batch";
import { prisma } from "../src/lib/prisma";

const limit = Math.min(200, Math.max(1, Number(process.argv[2]) || 40));

async function main() {
  const result = await runEmbedHealthBatch(limit);
  console.log(result);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
