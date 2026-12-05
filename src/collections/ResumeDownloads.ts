import type { CollectionConfig } from 'payload'

/* One row per click on a resume download link. Written by the public
   /get/resume endpoint through the local API, so nobody outside staff can
   create, read or change a row over REST or GraphQL. Nothing about the
   visitor is stored: only which file and which link. */
export const ResumeDownloads: CollectionConfig = {
  slug: 'resume-downloads',
  labels: { singular: 'Resume download', plural: 'Resume downloads' },
  admin: {
    useAsTitle: 'format',
    defaultColumns: ['format', 'source', 'createdAt'],
    description:
      'Each row is one click on a resume download link. Filter by format or source to count them.',
  },
  access: {
    create: ({ req }) => Boolean(req.user),
    read: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      name: 'format',
      type: 'select',
      required: true,
      options: [
        { label: 'Word (.docx)', value: 'docx' },
        { label: 'PDF', value: 'pdf' },
      ],
    },
    {
      name: 'source',
      type: 'text',
      admin: { description: 'Which link was clicked, for example home-hero.' },
    },
  ],
}
