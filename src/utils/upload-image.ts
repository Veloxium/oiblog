export async function uploadImage(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch("/api/upload", {
    method: "POST",
    body: formData,
  });
  const result = await response.json();

  if (!response.ok || typeof result.url !== "string") {
    throw new Error(
      typeof result.message === "string" ? result.message : "Upload gambar gagal"
    );
  }

  return result.url;
}
