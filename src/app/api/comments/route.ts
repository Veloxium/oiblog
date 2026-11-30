import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import prisma from "@/utils/connect";
import { getAuthSession } from "@/utils/auth";

const MAX_COMMENT_LENGTH = 1000;

export const GET = async (req: NextRequest) => {
    const postSlug = req.nextUrl.searchParams.get("postSlug");

    if (!postSlug) {
        return NextResponse.json({ message: "postSlug wajib diisi" }, { status: 400 });
    }

    try {
        const comments = await prisma.comment.findMany({
            where: { postSlug },
            include: {
                user: { select: { name: true, image: true, email: true } },
            },
            orderBy: { createdAt: "desc" },
        });
        return NextResponse.json({ comments });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ message: "Something went wrong" }, { status: 500 });
    }
};

export const POST = async (req: NextRequest) => {
    const session = await getAuthSession();
    const userEmail = session?.user?.email;
    if (!userEmail) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    let body: { desc?: string; postSlug?: string };
    try {
        body = await req.json();
    } catch {
        return NextResponse.json({ message: "Body request tidak valid" }, { status: 400 });
    }

    const desc = body.desc?.trim();
    const postSlug = body.postSlug?.trim();

    if (!desc || !postSlug) {
        return NextResponse.json({ message: "Komentar dan postSlug wajib diisi" }, { status: 400 });
    }
    if (desc.length > MAX_COMMENT_LENGTH) {
        return NextResponse.json(
            { message: `Komentar maksimal ${MAX_COMMENT_LENGTH} karakter` },
            { status: 400 }
        );
    }

    try {
        await prisma.comment.create({
            data: { desc, postSlug, userEmail },
        });
        return NextResponse.json({ message: "Komentar berhasil ditambahkan" }, { status: 201 });
    } catch (error) {
        // P2003 = foreign key gagal (postSlug tidak ada)
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
            return NextResponse.json({ message: "Artikel tidak ditemukan" }, { status: 404 });
        }
        console.error(error);
        return NextResponse.json({ message: "Something went wrong" }, { status: 500 });
    }
};

export const DELETE = async (req: NextRequest) => {
    const session = await getAuthSession();
    const userEmail = session?.user?.email;
    if (!userEmail) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    let body: { id?: string };
    try {
        body = await req.json();
    } catch {
        return NextResponse.json({ message: "Body request tidak valid" }, { status: 400 });
    }

    if (!body.id) {
        return NextResponse.json({ message: "id komentar wajib diisi" }, { status: 400 });
    }

    try {
        const comment = await prisma.comment.findUnique({
            where: { id: body.id },
            select: { userEmail: true },
        });

        if (!comment) {
            return NextResponse.json({ message: "Komentar tidak ditemukan" }, { status: 404 });
        }
        if (comment.userEmail !== userEmail) {
            return NextResponse.json(
                { message: "Anda tidak berhak menghapus komentar ini" },
                { status: 403 }
            );
        }

        await prisma.comment.delete({ where: { id: body.id } });
        return NextResponse.json({ message: "Komentar berhasil dihapus" });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ message: "Something went wrong" }, { status: 500 });
    }
};