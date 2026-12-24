const BLOG_URL =
  "https://raw.githubusercontent.com/himalayanrock2022-maker/him-tech-rcm/master/hima-final/blog.json";

const BASE = "https://www.himatechrcm.com";

const staticPaths = [
  "/",
  "/about",
  "/blog",
  "/contact",
  "/audit",
  "/specialties",
  "/services/medical-billing",
  "/services/revenue-cycle-management",
  "/services/medical-coding",
  "/services/provider-credentialing",
  "/services/payer-enrollment",
  "/services/denial-management",
  "/services/eligibility-verification",
  "/services/claims-management",
  "/services/prior-authorization",
  "/services/caqh-management",
  "/services/medicare-pecos",
  "/services/medicaid-enrollment",
  "/services/hospital-privileging",
  "/services/credentialing-tracking",
  "/tools/patient-bill-defender",
  "/tools/doctor-rcm-portal",
  "/privacy",
  "/terms",
  "/hipaa"
];

function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function formatDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().split("T")[0];
}

export default async function handler(req, res) {
  try {
    const response = await fetch(BLOG_URL);

    if (!response.ok) {
      throw new Error("Blog data unavailable");
    }

    const data = await response.json();

    const blogs = Array.isArray(data)
      ? data
      : data.posts || data.articles || [];

    const urls = new Map();

    staticPaths.forEach(path => {
      urls.set(BASE + path, "");
    });

    blogs.forEach(blog => {
      if (!blog.slug) return;

      if (String(blog.status).toLowerCase() === "draft") {
        return;
      }

      const slug = String(blog.slug)
        .trim()
        .replace(/\.html$/, "");

      const loc = BASE + "/blog/" + encodeURIComponent(slug);

      const lastmod = formatDate(
        blog.lastModified ||
        blog.updatedAt ||
        blog.date
      );

      urls.set(loc, lastmod);
    });

    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';

    xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';

    for (const [loc, lastmod] of urls) {
      xml += "  <url>\n";
      xml += `    <loc>${escapeXml(loc)}</loc>\n`;

      if (lastmod) {
        xml += `    <lastmod>${lastmod}</lastmod>\n`;
      }

      xml += "  </url>\n";
    }

    xml += "</urlset>";

    res.setHeader(
      "Content-Type",
      "application/xml; charset=utf-8"
    );

    res.setHeader(
      "Cache-Control",
      "public, s-maxage=3600, stale-while-revalidate=86400"
    );

    return res.status(200).send(xml);

  } catch (error) {
    return res.status(503).send("Sitemap temporarily unavailable");
  }
}
