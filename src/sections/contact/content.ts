import { defineContent, z } from '../../kernel/content';

const link = z.object({ text: z.string().min(1), href: z.string().min(1) });

const schema = z.object({
  heading: z.string().min(1),
  email: link,
  links: z.array(link).min(1),
});

export const content = defineContent(schema, {
  heading: 'Contact',
  email: { text: 'christianjuresh@gmail.com', href: 'mailto:christianjuresh@gmail.com' },
  links: [
    { text: 'GitHub', href: 'https://github.com/chrisJuresh' },
    { text: 'LinkedIn', href: 'https://linkedin.com/in/chrisjuresh' },
  ],
});
