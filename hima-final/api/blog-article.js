export default async function handler(req, res) {
  const slug = String(req.query.slug || "")
    .replace(/\.html$/, "");

  try {
    const response = await fetch(
      "https://raw.githubusercontent.com/himalayanrock2022-maker/him-tech-rcm/master/hima-final/blog.json"
    );

    if (!response.ok) {
      return res.status(503).send("Blog temporarily unavailable");
    }

    const data = await response.json();

    const posts = Array.isArray(data)
      ? data
      : data.posts || data.articles || [];

    const post = posts.find(p => p.slug === slug);

    if (!post) {
      return res.status(404).send("Article not found");
    }

    const escape = value => String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

    const canonical =
      "https://www.himatechrcm.com/blog/" +
      encodeURIComponent(post.slug);

    const title = escape(post.seoTitle || post.title);
    const description = escape(post.seoDescription || "");

    res.setHeader("Content-Type", "text/html; charset=utf-8");

    return res.status(200).send(`
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport"
          content="width=device-width, initial-scale=1.0">

        <title>${title}</title>

        <meta name="description"
          content="${description}">

        <link rel="canonical" href="${canonical}">

        <meta property="og:title" content="${title}">
        <meta property="og:description"
          content="${description}">
        <meta property="og:url" content="${canonical}">
        <meta property="og:type" content="article">
      </head>

      <body>
        <main>
          <article>
            <h1>${escape(post.title)}</h1>
            ${post.content || ""}
          </article>
        </main>
      </body>
      </html>
    `);
  } catch (error) {
    return res.status(503).send("Unable to load article");
  }
}
