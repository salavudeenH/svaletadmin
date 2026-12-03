"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { apiFetch } from "@/lib/api";

function parseList(value) {
  try {
    const list = JSON.parse(value || "[]");
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function payloadFromForm(formData) {
  const get = (k) => formData.get(k)?.toString().trim() || "";
  return {
    titre: get("titre"),
    slug: get("slug"),
    langue: get("langue") || "fr",
    categorie: get("categorie"),
    auteur: get("auteur"),
    resume: get("resume"),
    contenu: (formData.get("contenu")?.toString() || "").replace(/\r\n/g, "\n"),
    image_couverture: get("image_couverture"),
    meta_titre: get("meta_titre"),
    meta_description: get("meta_description"),
    statut: get("statut") || "brouillon",
    faq: parseList(formData.get("faq")),
    sources: parseList(formData.get("sources")),
  };
}

export async function createPostAction(prevState, formData) {
  try {
    await apiFetch("/admin/blog", { method: "POST", body: payloadFromForm(formData) });
  } catch (err) {
    return { error: err.message || "Erreur lors de la création." };
  }
  revalidatePath("/blog");
  redirect("/blog");
}

export async function updatePostAction(id, prevState, formData) {
  try {
    await apiFetch(`/admin/blog/${id}`, { method: "PUT", body: payloadFromForm(formData) });
  } catch (err) {
    return { error: err.message || "Erreur lors de l'enregistrement." };
  }
  revalidatePath("/blog");
  redirect("/blog");
}

export async function deletePostAction(id) {
  await apiFetch(`/admin/blog/${id}`, { method: "DELETE" });
  revalidatePath("/blog");
}
