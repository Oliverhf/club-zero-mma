import { prisma } from "../src/lib/prisma";

async function main() {
  await prisma.$executeRaw`
    UPDATE media_items AS m
    SET like_count = COALESCE((
      SELECT COUNT(*)::int FROM engagements e
      WHERE e.media_item_id = m.id AND e.kind = 'like'
    ), 0)
  `;
  console.log("Backfilled media_items.like_count from engagements.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
