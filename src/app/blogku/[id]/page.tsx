import EditBlogForm from "@/components/editblogform/editblogform";
import { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/utils/auth";
import { prisma } from "@/lib/prisma";
import type { MyPost } from "@/types/post";

export const metadata: Metadata = {
  title: "Edit Blog",
};

export const dynamic = "force-dynamic";

async function EditPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email;
  if (!email) redirect("/");

  const post = await prisma.post.findFirst({
    where: { id: params.id, userEmail: email },
  });
  if (!post) notFound();

  const data: MyPost = { ...post, createdAt: post.createdAt.toISOString() };

  return (
    <main>
      <div className="minh mb-20">
        <EditBlogForm data={data} />
      </div>
    </main>
  );
}

export default EditPage;
