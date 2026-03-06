import express from "express";
import Recipe from "../model/Recipe.js";

const router = express.Router();

const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";

router.get("/sitemap.xml", async (req, res) => {
  try {
    const recipes = await Recipe.find({ approved: true }).select("slug updatedAt").lean();

    const urls = [];
    // add homepage
    urls.push({ loc: `${FRONTEND_URL}/`, lastmod: new Date().toISOString() });

    // add recipe pages from DB
    for (const r of recipes) {
      if (r && r.slug) {
        urls.push({ loc: `${FRONTEND_URL}/tarif/${r.slug}`, lastmod: r.updatedAt ? new Date(r.updatedAt).toISOString() : undefined });
      }
    }

    const xmlItems = urls
      .map((u) => {
        return `  <url>\n    <loc>${u.loc}</loc>${u.lastmod ? `\n    <lastmod>${u.lastmod}</lastmod>` : ""}\n  </url>`;
      })
      .join("\n");

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${xmlItems}\n</urlset>`;

    res.header("Content-Type", "application/xml");
    return res.send(xml);
  } catch (err) {
    console.error(err);
    return res.status(500).send("Error generating sitemap");
  }
});

// Footer menu data (served from backend so frontend doesn't hardcode)
router.get("/api/footer", (req, res) => {
  const menu = [
    {
      title: "Ana Sayfalar",
      links: [
        { title: "Ana Sayfa", to: "/homePage" },
        { title: "Tarifler", to: "/homePage/tarifler" },
        { title: "Listeler", to: "/homePage/listeler" },
      ],
    },
    {
      title: "Tarifler",
      links: [
        { title: "Tarif Oluştur", to: "/tarif-olustur" },
        { title: "Favorilerim", to: "/favoriler" },
      ],
    },
    {
      title: "Hesap",
      links: [
        { title: "Profil", to: "/profile" },
        { title: "Giriş Yap", to: "/login" },
        { title: "Kayıt Ol", to: "/register" },
      ],
    },
    {
      title: "Bilgi",
      links: [
        { title: "Hakkında", to: "/about" },
        { title: "Destek", to: "/support" },
      ],
    },
  ];

  res.json({ menu });
});

export default router;
