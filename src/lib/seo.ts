import { getSiteUrl } from "./env";
import type { Board, Post } from "./types";
import { getPostHref, POST_TYPE_META } from "./utils";

export function buildPostJsonLd(post: Post) {
  const siteUrl = getSiteUrl();
  const postUrl = `${siteUrl}${getPostHref(post.slug)}`;
  const ogImage = post.coverImage?.startsWith("http")
    ? post.coverImage
    : `${siteUrl}/api/og?title=${encodeURIComponent(post.title)}&board=${encodeURIComponent(
        post.boardShortName || "JKExamHub"
      )}&type=${encodeURIComponent(POST_TYPE_META[post.type].label)}`;

  const graph: Array<Record<string, unknown>> = [
    {
      "@type": "EducationalOrganization",
      "@id": `${siteUrl}/#organization`,
      name: "JKExamHub",
      url: siteUrl,
      sameAs: ["https://t.me/jkexamhub"],
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
        {
          "@type": "ListItem",
          position: 2,
          name: post.boardShortName || "Exams",
          item: `${siteUrl}/boards/${post.boardSlug || "jkssb"}`,
        },
        {
          "@type": "ListItem",
          position: 3,
          name: post.title,
          item: postUrl,
        },
      ],
    },
  ];

  if (post.type === "notification") {
    graph.push({
      "@type": "NewsArticle",
      headline: post.seoTitle || post.title,
      description: post.seoDescription || post.excerpt,
      image: [ogImage],
      datePublished: post.publishedAt || post.createdAt,
      dateModified: post.updatedAt,
      author: { "@type": "Person", name: post.authorName },
      publisher: { "@id": `${siteUrl}/#organization` },
      mainEntityOfPage: { "@type": "WebPage", "@id": postUrl },
      articleSection: post.category,
      keywords: post.tags.join(", "),
    });
    if (post.lastDate) {
      graph.push({
        "@type": "JobPosting",
        title: post.title,
        description: post.excerpt,
        datePosted: post.publishedAt || post.createdAt,
        validThrough: post.lastDate,
        hiringOrganization: {
          "@type": "Organization",
          name: post.boardName || "Jammu & Kashmir Recruitment Board",
          sameAs: post.officialUrl || siteUrl,
        },
        jobLocation: {
          "@type": "Place",
          address: {
            "@type": "PostalAddress",
            addressRegion: "Jammu and Kashmir",
            addressCountry: "IN",
          },
        },
        employmentType: "FULL_TIME",
      });
    }
  } else {
    graph.push({
      "@type": "Article",
      headline: post.seoTitle || post.title,
      description: post.seoDescription || post.excerpt,
      image: [ogImage],
      datePublished: post.publishedAt || post.createdAt,
      dateModified: post.updatedAt,
      author: { "@type": "Organization", name: post.authorName },
      publisher: { "@id": `${siteUrl}/#organization` },
      mainEntityOfPage: { "@type": "WebPage", "@id": postUrl },
      articleSection: post.category,
    });
  }

  if (post.faqs && post.faqs.length > 0) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: post.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer,
        },
      })),
    });
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}

export function buildHomeJsonLd(boards: Board[]) {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "EducationalOrganization",
        "@id": `${siteUrl}/#organization`,
        name: "JKExamHub",
        url: siteUrl,
        description:
          "Unified Jammu & Kashmir competitive exam notifications, syllabuses, study materials, previous papers & mock tests across JKSSB, JKBOPEE, JKPSC/JKAS, J&K High Court & Universities.",
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: siteUrl,
        name: "JKExamHub",
        inLanguage: "en-IN",
        publisher: { "@id": `${siteUrl}/#organization` },
        potentialAction: {
          "@type": "SearchAction",
          target: `${siteUrl}/search?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "ItemList",
        name: "Jammu & Kashmir Exam Boards",
        itemListElement: boards.map((b, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: b.name,
          url: `${siteUrl}/boards/${b.slug}`,
        })),
      },
    ],
  };
}
