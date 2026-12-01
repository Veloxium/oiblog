"use client";

import { deletePost, deleteUser, getAdminData } from "@/actions/admin";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type {
  ActionResult,
  AdminData,
  AdminPost,
  AdminUser
} from "@/types/admin";
import {
  Eye,
  FileText,
  Loader2,
  Search,
  ShieldCheck,
  Trash2,
  Users,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import useSWR from "swr";

/* ---------- Sub-komponen ---------- */

function StatCard({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: number | string;
}) {
  return (
    <div className="flex items-center gap-4 rounded-lg border bg-card p-4">
      <div className="rounded-md bg-primary/10 p-2.5 text-primary">
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-2xl font-semibold leading-tight">{value}</p>
      </div>
    </div>
  );
}

function DeleteDialog({
  title,
  description,
  disabled,
  pending,
  onConfirm,
}: {
  title: string;
  description: string;
  disabled?: boolean;
  pending?: boolean;
  onConfirm: () => void;
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          disabled={disabled || pending}
          className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
          aria-label={title}
        >
          {pending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Trash2 className="h-4 w-4" />
          )}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent className="w-[90%] rounded-md">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-destructive">
            {title}
          </AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Batal</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            Hapus
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function SearchBox({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) {
  return (
    <div className="relative w-full sm:w-72">
      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="pl-9"
      />
    </div>
  );
}

function EmptyRow({ colSpan, text }: { colSpan: number; text: string }) {
  return (
    <TableRow>
      <TableCell
        colSpan={colSpan}
        className="h-24 text-center text-muted-foreground"
      >
        {text}
      </TableCell>
    </TableRow>
  );
}

function LoadingState() {
  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-20 rounded-lg" />
        ))}
      </div>
      <Skeleton className="h-64 rounded-lg" />
      <Skeleton className="h-64 rounded-lg" />
    </div>
  );
}

/* ---------- Komponen utama ---------- */

function TableUser() {
  const { data, error, isLoading, mutate } = useSWR<AdminData>(
    "admin-data",
    () => getAdminData(),
  );
  const [userQuery, setUserQuery] = useState("");
  const [postQuery, setPostQuery] = useState("");
  const [pendingId, setPendingId] = useState<string | null>(null);

  const runDelete = async (id: string, action: () => Promise<ActionResult>) => {
    setPendingId(id);
    try {
      const res = await action();
      if (res.success) {
        toast.success(res.message, { position: "top-right" });
        await mutate();
      } else {
        toast.error(res.message, { position: "top-right" });
      }
    } catch {
      toast.error("Terjadi kesalahan, coba lagi", { position: "top-right" });
    } finally {
      setPendingId(null);
    }
  };

  if (isLoading) return <LoadingState />;

  if (error || !data) {
    return (
      <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-6 text-center">
        <p className="font-medium text-destructive">Gagal memuat data</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Pastikan Anda login sebagai admin.
        </p>
        <Button variant="outline" className="mt-4" onClick={() => mutate()}>
          Coba lagi
        </Button>
      </div>
    );
  }

  const { users, posts } = data;
  const totalViews = posts.reduce(
    (sum: number, p: AdminPost) => sum + p.views,
    0,
  );

  const filteredUsers = users.filter((u: AdminUser) =>
    `${u.name ?? ""} ${u.email}`
      .toLowerCase()
      .includes(userQuery.toLowerCase()),
  );
  const filteredPosts = posts.filter((p: AdminPost) =>
    `${p.title} ${p.userEmail} ${p.slug}`
      .toLowerCase()
      .includes(postQuery.toLowerCase()),
  );

  return (
    <div className="mb-20 flex flex-col gap-10">
      {/* Statistik */}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={Users} label="Total User" value={users.length} />
        <StatCard icon={FileText} label="Total Blog" value={posts.length} />
        <StatCard
          icon={Eye}
          label="Total Views"
          value={totalViews.toLocaleString("id-ID")}
        />
      </div>

      {/* Users */}
      <section className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-lg font-semibold">
            Daftar User{" "}
            <span className="text-muted-foreground">
              ({filteredUsers.length})
            </span>
          </h2>
          <SearchBox
            value={userQuery}
            onChange={setUserQuery}
            placeholder="Cari nama atau email..."
          />
        </div>

        <div className="overflow-x-auto rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="w-14">No.</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Tagline</TableHead>
                <TableHead className="w-16 text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.length === 0 && (
                <EmptyRow colSpan={5} text="User tidak ditemukan." />
              )}
              {filteredUsers.map((user, index) => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium">{index + 1}</TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      {user.name && (
                        <span className="font-medium">{user.name}</span>
                      )}
                      <span className="text-sm text-muted-foreground">
                        {user.email}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    {user.role === "admin" ? (
                      <Badge className="gap-1">
                        <ShieldCheck className="h-3 w-3" /> admin
                      </Badge>
                    ) : (
                      <Badge variant="secondary">{user.role}</Badge>
                    )}
                  </TableCell>
                  <TableCell className="max-w-[220px] truncate text-muted-foreground">
                    {user.tagline || "-"}
                  </TableCell>
                  <TableCell className="text-right">
                    <DeleteDialog
                      title="Hapus User"
                      description={`Yakin ingin menghapus ${user.email}? Semua blog milik user ini juga akan terhapus.`}
                      disabled={user.role === "admin"}
                      pending={pendingId === user.id}
                      onConfirm={() =>
                        runDelete(user.id, () => deleteUser(user.email))
                      }
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </section>

      {/* Posts */}
      <section className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-lg font-semibold">
            Daftar Blog{" "}
            <span className="text-muted-foreground">
              ({filteredPosts.length})
            </span>
          </h2>
          <SearchBox
            value={postQuery}
            onChange={setPostQuery}
            placeholder="Cari judul, email, slug..."
          />
        </div>

        <div className="overflow-x-auto rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="w-14">No.</TableHead>
                <TableHead>Judul</TableHead>
                <TableHead>Penulis</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead className="text-right">Views</TableHead>
                <TableHead className="w-16 text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPosts.length === 0 && (
                <EmptyRow colSpan={6} text="Blog tidak ditemukan." />
              )}
              {filteredPosts.map((post, index) => (
                <TableRow key={post.id}>
                  <TableCell className="font-medium">{index + 1}</TableCell>
                  <TableCell className="max-w-[260px] truncate font-medium">
                    {post.title}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {post.userEmail}
                  </TableCell>
                  <TableCell>
                    <code className="rounded bg-muted px-1.5 py-0.5 text-xs">
                      {post.slug}
                    </code>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {(post.views ?? 0).toLocaleString("id-ID")}
                  </TableCell>
                  <TableCell className="text-right">
                    <DeleteDialog
                      title="Hapus Blog"
                      description={`Yakin ingin menghapus blog "${post.title}"?`}
                      pending={pendingId === post.id}
                      onConfirm={() =>
                        runDelete(post.id, () => deletePost(post.id))
                      }
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </section>
    </div>
  );
}

export default TableUser;