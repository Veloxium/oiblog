import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import prisma from "@/utils/connect";
import { getAuthSession } from "@/utils/auth";

const POST_PER_PAGE = 6;
const MAX_SLUG_LENGTH = 80;


const slugify = (text: string): string => {
    const slug = text
        .normalize("NFD") // pisahkan huruf dan aksen (é -> e + ´)
        .replace(/[\u0300-\u036f]/g, "") // buang aksen
        .toLowerCase()
        .trim()
        .replace(/&/g, " dan ")
        .replace(/[^a-z0-9]+/g, "-") // selain huruf/angka -> tanda hubung
        .replace(/^-+|-+$/g, "") // buang tanda hubung di awal/akhir
        .slice(0, MAX_SLUG_LENGTH)
        .replace(/-+$/g, ""); // buang tanda hubung sisa akibat slice

    return slug || "post"; // fallback jika judul hanya berisi simbol/emoji
};

const generateUniqueSlug = async (title: string): Promise<string> => {
    const base = slugify(title);
    let candidate = base;
    let counter = 2;

    while (await prisma.post.findFirst({ where: { slug: candidate }, select: { id: true } })) {
        candidate = `${base}-${counter}`;
        counter++;
        if (counter > 50) {
            // fallback acak jika terlalu banyak bentrok
            candidate = `${base}-${Math.random().toString(36).slice(2, 8)}`;
            break;
        }
    }
    return candidate;
};

import { getPosts } from "@/utils/posts";

export const GET = async (req: NextRequest) => {
    const { searchParams } = new URL(req.url);
    try {
        const { posts, count } = await getPosts({
            page: parseInt(searchParams.get("page") || "1", 10),
            cat: searchParams.get("cat") || undefined,
            search: searchParams.get("search") || undefined,
        });
        return NextResponse.json({ posts, count });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ message: "Something went wrong" }, { status: 500 });
    }
};

export const POST = async (req: NextRequest) => {
    const session = await getAuthSession();
    if (!session?.user?.email) {
        return NextResponse.json({ message: "Not authorized" }, { status: 401 });
    }
    const userEmail = session.user.email;

    let body: { title?: string; desc?: string; img?: string; catSlug?: string };
    try {
        body = await req.json();
    } catch {
        return NextResponse.json({ message: "Body request tidak valid" }, { status: 400 });
    }

    const title = body.title?.trim();
    const desc = body.desc?.trim();
    const catSlug = body.catSlug?.trim();
    const img = body.img?.trim() || undefined;

    if (!title || !desc || !catSlug) {
        return NextResponse.json({ message: "Judul, isi, dan kategori wajib diisi" }, { status: 400 });
    }

    try {
        const category = await prisma.category.findUnique({ where: { slug: catSlug } });
        if (!category) {
            return NextResponse.json(
                { message: `Kategori "${catSlug}" tidak ditemukan` },
                { status: 400 }
            );
        }

        // Retry kecil untuk kasus dua request membuat slug yang sama bersamaan
        for (let attempt = 0; attempt < 3; attempt++) {
            const slug = await generateUniqueSlug(title);
            try {
                const post = await prisma.post.create({
                    data: { title, desc, img, slug, catSlug, userEmail },
                    select: { slug: true },
                });

                return NextResponse.json(
                    { message: "Blog berhasil ditambahkan", slug: post.slug },
                    { status: 201 }
                );
            } catch (error) {
                const isSlugConflict =
                    error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
                if (!isSlugConflict || attempt === 2) throw error;
            }
        }

        return NextResponse.json({ message: "Gagal membuat slug unik" }, { status: 409 });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ message: "Something went wrong" }, { status: 500 });
    }
};