"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/utils/auth"; 
import { prisma } from "@/lib/prisma";

export async function getProfile() {
    const session = await getServerSession(authOptions);
    const email = session?.user?.email;
    if (!email) return null;

    return prisma.user.findUnique({
        where: { email },
        select: { name: true, email: true, image: true, tagline: true },
    });
}

export async function updateTagline(tagline: string) {
    const session = await getServerSession(authOptions);
    const email = session?.user?.email;
    if (!email) return { success: false, message: "Unauthorized" };

    await prisma.user.update({
        where: { email },
        data: { tagline: tagline.trim() },
    });

    return { success: true, message: "Tagline berhasil diperbarui" };
}