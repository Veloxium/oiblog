import { Prisma } from "@prisma/client";
import prisma from "@/utils/connect";
import { cache } from "react";

export const POST_PER_PAGE = 6;

export async function getPosts({
    page = 1,
    cat,
    search,
}: {
    page?: number;
    cat?: string;
    search?: string;
}) {
    const safePage = Math.max(1, Math.floor(page) || 1);

    const where: Prisma.PostWhereInput = {
        ...(cat && { catSlug: cat }),
        ...(search && { title: { contains: search, mode: "insensitive" } }),
    };

    const [posts, count] = await prisma.$transaction([
        prisma.post.findMany({
            take: POST_PER_PAGE,
            skip: POST_PER_PAGE * (safePage - 1),
            where,
            orderBy: { createdAt: "desc" },
            include: {
                cat: { select: { title: true } },
                user: { select: { name: true, image: true } }, // tambahkan tagline jika ada di model User
            },
        }),
        prisma.post.count({ where }),
    ]);

    return { posts, count, page: safePage };
}

export type PostWithRelations = Awaited<ReturnType<typeof getPosts>>["posts"][number];

export const getPostBySlug = cache(async (slug: string) => {
    return prisma.post.findUnique({
        where: { slug },
        include: {
            cat: { select: { title: true } },
            user: { select: { name: true, image: true, tagline: true } },
        },
    });
});

export async function getNewestPosts({
    take = 4,
    excludeSlug,
}: {
    take?: number;
    excludeSlug?: string;
} = {}) {
    return prisma.post.findMany({
        take,
        where: excludeSlug ? { slug: { not: excludeSlug } } : undefined,
        orderBy: { createdAt: "desc" },
        select: {
            id: true,
            title: true,
            slug: true,
            img: true,
            createdAt: true,
            user: { select: { name: true, image: true } },
            cat: { select: { title: true } },
        },
    });
}
