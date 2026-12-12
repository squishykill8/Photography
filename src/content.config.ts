import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Every collection here is edited through the admin panel (public/admin/config.yml).
// Photo paths look like "@uploads/name.jpg" (src/assets/uploads), so Astro can optimize them.

const settings = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/settings' }),
  schema: z.object({
    siteName: z.string(),
    tagline: z.string().optional(),
    theme: z.enum(['light', 'dark']).default('light'),
    showThemeToggle: z.boolean().default(true),
    accentColor: z.string().default('#b08d57'),
    headingFont: z.string().default('Cormorant Garamond'),
    bodyFont: z.string().default('Jost'),
    instagram: z.string().optional(),
    facebook: z.string().optional(),
    footerText: z.string().optional(),
  }),
});

const home = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/home' }),
  schema: ({ image }) =>
    z.object({
      // Banner slideshow photos, in order. The first one also shows when sharing the site.
      bannerImages: z.array(image()).min(1),
      bannerAlt: z.string().default(''),
      slideSeconds: z.number().min(2).max(30).default(6),
      headline: z.string(),
      subheadline: z.string().optional(),
      buttonText: z.string().optional(),
      // Everything below the banner: sections added, edited and reordered in the admin panel.
      sections: z
        .array(
          z.discriminatedUnion('type', [
            z.object({
              type: z.literal('intro'),
              eyebrow: z.string().optional(),
              heading: z.string(),
              text: z.string().optional(),
              image: image().optional(),
              imageAlt: z.string().default(''),
              imageSide: z.enum(['left', 'right']).default('left'),
              buttonText: z.string().optional(),
              buttonLink: z.string().optional(),
            }),
            z.object({
              type: z.literal('portfolio'),
              eyebrow: z.string().optional(),
              heading: z.string().default('Portfolio'),
            }),
            z.object({
              type: z.literal('about'),
              eyebrow: z.string().optional(),
              heading: z.string().optional(),
              buttonText: z.string().optional(),
            }),
            z.object({
              type: z.literal('services'),
              eyebrow: z.string().optional(),
              heading: z.string().optional(),
              intro: z.string().optional(),
              buttonText: z.string().optional(),
            }),
            z.object({
              type: z.literal('cta'),
              eyebrow: z.string().optional(),
              heading: z.string(),
              text: z.string().optional(),
              buttonText: z.string().optional(),
              buttonLink: z.string().optional(),
              image: image().optional(),
              imageAlt: z.string().default(''),
            }),
          ]),
        )
        .default([{ type: 'portfolio', heading: 'Portfolio' }]),
    }),
});

const galleries = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/galleries' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      order: z.number().default(10),
      showOnHome: z.boolean().default(true),
      cover: image(),
      coverAlt: z.string().default(''),
      // Heading above the buttons at the bottom of the gallery page (empty = no heading).
      ctaHeading: z.string().optional(),
      // Photos in display order (picked and reordered together in the admin panel).
      photos: z.array(image()).default([]),
      // Optional descriptions and captions for individual photos.
      photoDetails: z
        .array(
          z.object({
            image: image(),
            alt: z.string().optional(),
            caption: z.string().optional(),
          }),
        )
        .default([]),
    }),
});

const contact = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/contact' }),
  schema: ({ image }) =>
    z.object({
      heading: z.string(),
      headshot: image(),
      headshotAlt: z.string().default(''),
      bio: z.string(),
      email: z.string().optional(),
      phone: z.string().optional(),
      location: z.string().optional(),
      formHeading: z.string().default('Get in touch'),
      inquiryTypes: z.array(z.string()).default(['Wedding', 'Portrait', 'Interior', 'Landscape print', 'Other']),
      thanksMessage: z.string().default("Thank you! I'll get back to you within two business days."),
      // Web3Forms access key: messages from the contact form are emailed to the address it was created for.
      formAccessKey: z.string().optional(),
    }),
});

const services = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/services' }),
  schema: z.object({
    heading: z.string().default('Services & Pricing'),
    intro: z.string().optional(),
    categories: z
      .array(
        z.object({
          title: z.string(),
          // Optional: the gallery this service matches (its cover photo is shown, and the gallery links here).
          gallery: z.string().optional(),
          // Preselects this choice in the contact form's "I'm interested in" dropdown.
          inquiryType: z.string().optional(),
          intro: z.string().optional(),
          packages: z
            .array(
              z.object({
                name: z.string(),
                price: z.string(),
                priceNote: z.string().optional(),
                description: z.string().optional(),
                includes: z.array(z.string()).default([]),
                highlight: z.boolean().default(false),
              }),
            )
            .default([]),
          addOns: z.array(z.object({ name: z.string(), price: z.string() })).default([]),
        }),
      )
      .default([]),
    footnote: z.string().optional(),
  }),
});

export const collections = { settings, home, galleries, contact, services };
