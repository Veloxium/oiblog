import type { Role } from "@prisma/client";

export type AdminUser = {
    id: string;
    name: string | null;
    email: string; 
    image: string | null;
    role: Role;
    tagline: string | null;
};

export type AdminPost = {
    id: string;
    title: string;
    slug: string;
    views: number;
    userEmail: string;
    createdAt: string;
};

export type AdminData = {
    users: AdminUser[];
    posts: AdminPost[];
};

export type ActionResult = { success: boolean; message: string };