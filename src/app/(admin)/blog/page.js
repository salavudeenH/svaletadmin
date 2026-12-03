import Link from "next/link";
import { apiFetch } from "@/lib/api";
import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Table, { Th, Td } from "@/components/ui/Table";
import DeletePostButton from "./DeletePostButton";

function fmtDate(d) {
  return d ? new Date(d).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" }) : "—";
}

export default async function BlogPage() {
  const { data: posts } = await apiFetch("/admin/blog");

  return (
    <div>
      <PageHeader
        title="Blog"
        description="Articles publiés sur svalet.com/blog pour le référencement."
        actions={<Button href="/blog/new">+ Nouvel article</Button>}
      />

      <Table>
        <thead className="bg-gray-50 text-left text-gray-500">
          <tr>
            <Th>Titre</Th>
            <Th>Langue</Th>
            <Th>Catégorie</Th>
            <Th>Statut</Th>
            <Th>Publié le</Th>
            <Th>Modifié le</Th>
            <Th></Th>
          </tr>
        </thead>
        <tbody>
          {posts.map((p) => (
            <tr key={p._id} className="border-t border-gray-100 hover:bg-gray-50">
              <Td>
                <Link href={`/blog/${p._id}`} className="font-medium text-brand hover:underline">
                  {p.titre}
                </Link>
                <div className="text-xs text-gray-400">/{p.langue}/blog/{p.slug}</div>
              </Td>
              <Td className="uppercase">{p.langue}</Td>
              <Td>{p.categorie}</Td>
              <Td>
                <Badge variant={p.statut === "publie" ? "success" : "neutral"}>
                  {p.statut === "publie" ? "Publié" : "Brouillon"}
                </Badge>
              </Td>
              <Td>{fmtDate(p.publie_le)}</Td>
              <Td>{fmtDate(p.updatedAt)}</Td>
              <Td className="text-right whitespace-nowrap space-x-3">
                {p.statut === "publie" && (
                  <a
                    href={`https://www.svalet.com/${p.langue}/blog/${p.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-gray-500 hover:text-brand hover:underline"
                  >
                    Voir
                  </a>
                )}
                <DeletePostButton id={p._id} />
              </Td>
            </tr>
          ))}
          {posts.length === 0 && (
            <tr>
              <Td colSpan={7} className="py-8 text-center text-gray-400">
                Aucun article pour l'instant.
              </Td>
            </tr>
          )}
        </tbody>
      </Table>
    </div>
  );
}
