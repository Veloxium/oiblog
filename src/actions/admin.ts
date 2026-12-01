"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/utils/auth";
import { prisma } from "@/lib/prisma";
import type { AdminData, ActionResult } from "@/types/admin";

async function requireAdmin() {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email || session.user.role !== "admin") {
        throw new Error("Unauthorized");
    }
    return session;
}

export async function getAdminData(): Promise<AdminData> {
    await requireAdmin();

    const [users, posts] = await Promise.all([
        prisma.user.findMany({
            select: { id: true, name: true, email: true, image: true, role: true, tagline: true },
            orderBy: { email: "asc" },
        }),
        prisma.post.findMany({
            select: { id: true, title: true, slug: true, views: true, userEmail: true, createdAt: true },
            orderBy: { createdAt: "desc" },
        }),
    ]);

    return {
        // email di schema nullable, jadi user tanpa email dibuang agar tipenya string
        users: users.flatMap((u) => (u.email ? [{ ...u, email: u.email }] : [])),
        posts: posts.map((p) => ({ ...p, createdAt: p.createdAt.toISOString() })),
    };
}

export async function deleteUser(email: string): Promise<ActionResult> {
    const session = await requireAdmin();

    if (email === session.user.email) {
        return { success: false, message: "Tidak bisa menghapus akun sendiri" };
    }

    const target = await prisma.user.findUnique({ where: { email } });
    if (!target) return { success: false, message: "User tidak ditemukan" };
    if (target.role === "admin") {
        return { success: false, message: "Admin tidak bisa dihapus" };
    }

    await prisma.$transaction([
        prisma.comment.deleteMany({ where: { userEmail: email } }),
        prisma.post.deleteMany({ where: { userEmail: email } }),
        prisma.user.delete({ where: { email } }),
    ]);

    return { success: true, message: "User berhasil dihapus" };
}

export async function deletePost(id: string): Promise<ActionResult> {
    await requireAdmin();
    await prisma.post.delete({ where: { id } });
    return { success: true, message: "Blog berhasil dihapus" };
}