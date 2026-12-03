"use client";

import { useActionState, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import Button from "@/components/ui/Button";
import FormField, { Input, Select, Textarea } from "@/components/ui/FormField";

const initialState = { error: null };

function slugify(text) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);
}

function Counter({ value, max }) {
  const n = value.length;
  return <span className={`text-xs ${n > max ? "text-red-600" : "text-gray-400"}`}>{n}/{max}</span>;
}

function ListEditor({ label, items, setItems, fields, addLabel }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-gray-700">{label}</p>
      {items.map((item, i) => (
        <div key={i} className="flex flex-col sm:flex-row gap-2 items-start">
          {fields.map((f) =>
            f.multiline ? (
              <Textarea
                key={f.key}
                rows={2}
                placeholder={f.placeholder}
                value={item[f.key] || ""}
                onChange={(e) => setItems(items.map((it, j) => (j === i ? { ...it, [f.key]: e.target.value } : it)))}
              />
            ) : (
              <Input
                key={f.key}
                placeholder={f.placeholder}
                value={item[f.key] || ""}
                onChange={(e) => setItems(items.map((it, j) => (j === i ? { ...it, [f.key]: e.target.value } : it)))}
              />
            )
          )}
          <button
            type="button"
            onClick={() => setItems(items.filter((_, j) => j !== i))}
            className="text-sm text-red-500 hover:underline shrink-0 py-2"
          >
            Retirer
          </button>
        </div>
      ))}
      <button type="button" onClick={() => setItems([...items, {}])} className="text-sm text-brand hover:underline">
        + {addLabel}
      </button>
    </div>
  );
}

export default function BlogForm({ post, action, submitLabel = "Enregistrer" }) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const [titre, setTitre] = useState(post?.titre || "");
  const [slug, setSlug] = useState(post?.slug || "");
  const [slugEdited, setSlugEdited] = useState(Boolean(post?.slug));
  const [resume, setResume] = useState(post?.resume || "");
  const [contenu, setContenu] = useState(post?.contenu || "");
  const [metaTitre, setMetaTitre] = useState(post?.meta_titre || "");
  const [metaDescription, setMetaDescription] = useState(post?.meta_description || "");
  const [faq, setFaq] = useState(post?.faq?.length ? post.faq : []);
  const [sources, setSources] = useState(post?.sources?.length ? post.sources : []);
  const [preview, setPreview] = useState(false);

  return (
    <form action={formAction} className="space-y-6 max-w-4xl">
      <input type="hidden" name="faq" value={JSON.stringify(faq)} />
      <input type="hidden" name="sources" value={JSON.stringify(sources)} />

      <div className="bg-white rounded-card border border-gray-200 p-4 sm:p-5 space-y-4">
        <h2 className="font-semibold text-ink">Article</h2>
        <FormField label="Titre *">
          <Input
            name="titre"
            required
            value={titre}
            onChange={(e) => {
              setTitre(e.target.value);
              if (!slugEdited) setSlug(slugify(e.target.value));
            }}
          />
        </FormField>
        <FormField label="Adresse de l'article (slug)">
          <Input
            name="slug"
            value={slug}
            onChange={(e) => {
              setSlug(e.target.value);
              setSlugEdited(true);
            }}
          />
          <p className="text-xs text-gray-400 mt-1">svalet.com/fr/blog/{slug || "…"}</p>
        </FormField>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <FormField label="Langue">
            <Select name="langue" defaultValue={post?.langue || "fr"}>
              <option value="fr">Français</option>
              <option value="en">English</option>
            </Select>
          </FormField>
          <FormField label="Catégorie">
            <Input name="categorie" defaultValue={post?.categorie || "Conseils"} />
          </FormField>
          <FormField label="Auteur">
            <Input name="auteur" defaultValue={post?.auteur || "Équipe SVALET"} />
          </FormField>
        </div>
        <FormField label="Résumé * (affiché dans la liste des articles)">
          <Textarea name="resume" required rows={2} value={resume} onChange={(e) => setResume(e.target.value)} />
          <Counter value={resume} max={300} />
        </FormField>
        <FormField label="Image de couverture (URL, optionnel)">
          <Input name="image_couverture" defaultValue={post?.image_couverture || ""} placeholder="https://…" />
        </FormField>
      </div>

      <div className="bg-white rounded-card border border-gray-200 p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-ink">Contenu</h2>
          <div className="flex rounded-lg border border-gray-200 overflow-hidden text-sm">
            <button type="button" onClick={() => setPreview(false)} className={`px-3 py-1.5 ${!preview ? "bg-ink text-white" : "bg-white"}`}>
              Écrire
            </button>
            <button type="button" onClick={() => setPreview(true)} className={`px-3 py-1.5 ${preview ? "bg-ink text-white" : "bg-white"}`}>
              Aperçu
            </button>
          </div>
        </div>
        <p className="text-xs text-gray-400">
          Mise en forme : <code>## Titre de section</code>, <code>### Sous-titre</code>, <code>**gras**</code>, <code>- liste</code>,{" "}
          <code>[texte du lien](https://…)</code>.
        </p>
        {/* textarea cachée (et non input) pour conserver les retours à la ligne à l'envoi */}
        <textarea name="contenu" value={contenu} readOnly className="hidden" />
        {preview ? (
          <div className="prose-blog min-h-[24rem] rounded-lg border border-gray-200 p-4">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{contenu || "*Rien à afficher.*"}</ReactMarkdown>
          </div>
        ) : (
          <Textarea rows={22} value={contenu} onChange={(e) => setContenu(e.target.value)} className="font-mono text-[13px]" />
        )}
      </div>

      <div className="bg-white rounded-card border border-gray-200 p-4 sm:p-5 space-y-5">
        <ListEditor
          label="Questions fréquentes (affichées en fin d'article et lues par Google)"
          items={faq}
          setItems={setFaq}
          addLabel="Ajouter une question"
          fields={[
            { key: "question", placeholder: "Question" },
            { key: "reponse", placeholder: "Réponse", multiline: true },
          ]}
        />
        <ListEditor
          label="Sources citées"
          items={sources}
          setItems={setSources}
          addLabel="Ajouter une source"
          fields={[
            { key: "titre", placeholder: "Nom de la source" },
            { key: "url", placeholder: "https://…" },
          ]}
        />
      </div>

      <div className="bg-white rounded-card border border-gray-200 p-4 sm:p-5 space-y-4">
        <h2 className="font-semibold text-ink">Référencement (optionnel)</h2>
        <FormField label="Titre pour Google (sinon le titre de l'article)">
          <Input name="meta_titre" value={metaTitre} onChange={(e) => setMetaTitre(e.target.value)} />
          <Counter value={metaTitre} max={60} />
        </FormField>
        <FormField label="Description pour Google (sinon le résumé)">
          <Textarea name="meta_description" rows={2} value={metaDescription} onChange={(e) => setMetaDescription(e.target.value)} />
          <Counter value={metaDescription} max={160} />
        </FormField>
      </div>

      <div className="bg-white rounded-card border border-gray-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4">
        <FormField label="Statut" className="sm:w-56">
          <Select name="statut" defaultValue={post?.statut || "brouillon"}>
            <option value="brouillon">Brouillon (invisible sur le site)</option>
            <option value="publie">Publié</option>
          </Select>
        </FormField>
        <div className="sm:ml-auto">
          <Button type="submit" disabled={pending} className="w-full sm:w-auto">
            {pending ? "Enregistrement..." : submitLabel}
          </Button>
        </div>
      </div>

      {state?.error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{state.error}</p>
      )}
    </form>
  );
}
