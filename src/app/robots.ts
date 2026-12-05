import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/privacy-policy'],
        disallow: ['/api/', '/thank-you'],
      },
      {
        userAgent: [
          'GPTBot',
          'OAI-SearchBot',
          'ChatGPT-User',
          'PerplexityBot',
          'ClaudeBot',
          'Google-Extended',
        ],
        allow: ['/'],
        disallow: ['/api/', '/thank-you'],
      },
    ],
    sitemap: 'https://alamedaplotsbydlf.in/sitemap.xml',
    host: 'https://alamedaplotsbydlf.in',
  };
}
