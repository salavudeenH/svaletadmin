import Link from "next/link";
import { apiFetch } from "@/lib/api";
import BlogForm from "../BlogForm";
import { updatePostAction } from "../actions";

export default async function EditPostPage({ params }) {
  const { id } = await params;
  const { data: post } = await apiFetch(`/admin/blog/${id}`);
  const boundAction = updatePostAction.bind(null, id);

  return (
    <div>
      <Link href="/blog" className="text-sm text-brand hover:underline">
        ← Retour au blog
      </Link>
      <h1 className="text-xl sm:text-2xl font-bold text-ink mt-2 mb-6">{post.titre}</h1>
      <BlogForm post={post} action={boundAction} />
    </div>
  );
}
