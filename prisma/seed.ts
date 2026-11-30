import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const categories: { slug: string; title: string }[] = [
    { slug: "teknologi", title: "Teknologi" },
    { slug: "politik", title: "Politik" },
    { slug: "fashion", title: "Fashion" },
    { slug: "kesehatandankebugaran", title: "Kesehatan dan Kebugaran" },
    { slug: "wisatadankuliner", title: "Wisata dan Kuliner" },
    { slug: "senidanhiburan", title: "Seni dan Hiburan" },
    { slug: "pendidikan", title: "Pendidikan" },
    { slug: "lingkungan", title: "Lingkungan" },
];

async function main() {
    for (const category of categories) {
        await prisma.category.upsert({
            where: { slug: category.slug },
            update: { title: category.title },
            create: category,
        });
    }
    console.log(`Seed selesai: ${categories.length} kategori`);
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(() => prisma.$disconnect());