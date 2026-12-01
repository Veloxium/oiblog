"use client";

import React, { FormEvent, useEffect } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { kategori } from "@/components/navbar/navbar";
import { Button } from "@/components/ui/button";
import dynamic from "next/dynamic";
const ReactQuill = dynamic(() => import("react-quill"), { ssr: false });
import "react-quill/dist/quill.snow.css";
import { useSession } from "next-auth/react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { uploadImage } from "@/utils/upload-image";
import { updatePost } from "@/actions/post";
import type { MyPost } from "@/types/post";

function EditBlogForm({ data }: { data: MyPost }) {
  const [value, setValue] = React.useState(data.desc);
  const [image, setImage] = React.useState<string | null>(data.img);
  const [file, setFile] = React.useState<File | null>(null);
  const [imgUrl, setImgUrl] = React.useState("");
  const [isDone, setIsDone] = React.useState(true);
  const [isSaving, setIsSaving] = React.useState(false);
  const [selectTopik, setSelectTopik] = React.useState(data.catSlug);
  const { status } = useSession({ required: true });

  const router = useRouter();

  useEffect(() => {
    if (!file) return;

    let active = true;
    setIsDone(false);
    setImgUrl("");
    uploadImage(file)
      .then((url) => {
        if (active) setImgUrl(url);
      })
      .catch((error: unknown) => {
        if (active) {
          toast.error(
            error instanceof Error ? error.message : "Upload gambar gagal",
          );
        }
      })
      .finally(() => {
        if (active) setIsDone(true);
      });

    return () => {
      active = false;
    };
  }, [file]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const formData = new FormData(e.currentTarget);
    const title = (formData.get("title") as string) ?? "";

    if (!title.trim() || !value.trim()) {
      toast.error("Judul dan deskripsi tidak boleh kosong", {
        position: "top-right",
      });
      return;
    }
    if (!selectTopik) {
      toast.error("Topik belum dipilih", { position: "top-right" });
      return;
    }
    if (!image) {
      toast.error("Gambar belum dipilih", { position: "top-right" });
      return;
    }
    if (file && !imgUrl) {
      toast.error("Gambar belum berhasil diunggah", { position: "top-right" });
      return;
    }

    setIsSaving(true);
    try {
      const res = await updatePost({
        id: data.id,
        title,
        desc: value,
        catSlug: selectTopik,
        img: file ? imgUrl : (data.img as string),
      });

      if (res.success) {
        toast.success(res.message, { position: "top-right" });
        router.push("/blogku");
        router.refresh();
      } else {
        toast.error(res.message, { position: "top-right" });
      }
    } catch {
      toast.error("Terjadi kesalahan, coba lagi", { position: "top-right" });
    } finally {
      setIsSaving(false);
    }
  }

  if (status === "loading")
    return (
      <main className="minh flex items-center justify-center">Loading...</main>
    );

  const busy = !isDone || isSaving;

  return (
    <div>
      <h1 className="text-xl font-normal mb-4">Edit Blog-mu</h1>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 my-4">
        <p className="-mb-2 font-bold">Judul</p>
        <div className="flex flex-col md:flex-row gap-4">
          <Input
            type="text"
            name="title"
            placeholder="Judul Blog"
            defaultValue={data.title}
          />
          <Select value={selectTopik} onValueChange={setSelectTopik}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Pilih Topik" />
            </SelectTrigger>
            <SelectContent>
              {kategori?.map((item) => (
                <SelectItem
                  key={item.title}
                  value={item.title.replace(/\s/g, "").toLocaleLowerCase()}
                >
                  {item.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <p className="-mb-2 font-bold">Isi Blog</p>
        <ReactQuill
          theme="snow"
          value={value}
          onChange={setValue}
          placeholder="Tulis Blog Mu disini..."
        />

        <p className="-mb-2 font-bold">Gambar Latar</p>
        <div className="flex flex-col gap-2">
          {image && (
            <div className="relative w-full h-[200px] rounded-md overflow-hidden">
              <Image
                src={image}
                alt="Gambar Latar"
                className="object-cover"
                fill
                sizes="100vw"
              />
            </div>
          )}
          <Input
            type="file"
            accept="image/*"
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
              const selected = e.target.files?.[0];
              if (!selected) return;
              setImage(URL.createObjectURL(selected));
              setFile(selected);
            }}
          />
        </div>

        <div className="flex gap-2">
          <Button type="submit" disabled={busy}>
            {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isSaving
              ? "Menyimpan..."
              : !isDone
                ? "Mengunggah gambar..."
                : "Simpan Perubahan"}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={isSaving}
            onClick={() => router.push("/blogku")}
          >
            Batal
          </Button>
        </div>
      </form>
    </div>
  );
}

export default EditBlogForm;
