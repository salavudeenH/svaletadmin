import Link from "next/link";
import BlogForm from "../BlogForm";
import { createPostAction } from "../actions";

export default function NewPostPage() {
  return (
    <div>
      <Link href="/blog" className="text-sm text-brand hover:underline">
        ← Retour au blog
      </Link>
      <h1 className="text-xl sm:text-2xl font-bold text-ink mt-2 mb-6">Nouvel article</h1>
      <BlogForm action={createPostAction} submitLabel="Créer l'article" />
    </div>
  );
}
