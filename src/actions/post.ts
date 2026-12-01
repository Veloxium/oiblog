"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/utils/auth";
import { prisma } from "@/lib/prisma";
import type { MyPost } from "@/types/post";
import { revalidatePath } from "next/cache";
import type { ActionResult } from "@/types/admin";

export async function getMyPosts(): Promise<MyPost[]> {
    const session = await getServerSession(authOptions);
    const email = session?.user?.email;
    if (!email) throw new Error("Unauthorized");

    const posts = await prisma.post.findMany({
        where: { userEmail: email },
        orderBy: { createdAt: "desc" },
    });

    return posts.map((p) => ({ ...p, createdAt: p.createdAt.toISOString() }));
}

export async function updatePost(input: {
    id: string;
    title: string;
    desc: string;
    catSlug: string;
    img: string;
}): Promise<ActionResult> {
    const session = await getServerSession(authOptions);
    const email = session?.user?.email;
    if (!email) return { success: false, message: "Unauthorized" };

    const title = input.title.trim();
    const desc = input.desc.trim();
    if (!title || !desc) {
        return { success: false, message: "Judul dan deskripsi tidak boleh kosong" };
    }

    const post = await prisma.post.findFirst({
        where: { id: input.id, userEmail: email },
        select: { id: true },
    });
    if (!post) return { success: false, message: "Blog tidak ditemukan" };

    try {
        await prisma.post.update({
            where: { id: post.id },
            data: { title, desc, catSlug: input.catSlug, img: input.img },
        });
    } catch {
        // contoh penyebab: catSlug tidak ada di tabel Category
        return { success: false, message: "Gagal menyimpan, periksa topik yang dipilih" };
    }

    revalidatePath("/blogku"); // sesuaikan dengan path Anda
    return { success: true, message: "Blog berhasil diperbarui" };
}