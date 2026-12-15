import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'portfolioProject',
  title: 'Portfolio Project',
  type: 'document',
  fields: [
    defineField({
      name: 'slug',
      title: 'ID / anchor',
      type: 'slug',
      options: {source: 'name'},
      validation: (R) => R.required(),
    }),
    defineField({name: 'num', title: 'Number label', type: 'string', description: 'e.g. 01'}),
    defineField({
      name: 'category',
      title: 'Categories',
      type: 'array',
      of: [{type: 'string'}],
      options: {
        list: [
          {title: 'Kitchen', value: 'kitchen'},
          {title: 'Bedroom', value: 'bedroom'},
          {title: 'Hallway', value: 'hallway'},
          {title: 'Wardrobe', value: 'wardrobe'},
          {title: 'Bathroom', value: 'bathroom'},
          {title: 'Living Room', value: 'living'},
          {title: 'Doors', value: 'doors'},
        ],
        layout: 'grid',
      },
      description: 'Select every room type this project covers. Used as filters on the Portfolio page.',
      validation: (R) => R.required().min(1),
    }),
    defineField({name: 'name', title: 'Project name', type: 'string', validation: (R) => R.required()}),
    defineField({
      name: 'tags',
      title: 'Tags',
      type: 'array',
      of: [{type: 'string'}],
    }),
    defineField({name: 'location', title: 'Location', type: 'string'}),
    defineField({name: 'duration', title: 'Duration', type: 'string'}),
    defineField({name: 'year', title: 'Year', type: 'string'}),
    defineField({name: 'description', title: 'Description', type: 'text', rows: 4}),
    defineField({
      name: 'specs',
      title: 'Specs',
      type: 'array',
      of: [{type: 'keyValue'}],
    }),
    defineField({
      name: 'gallery',
      title: 'Gallery',
      type: 'array',
      of: [
        defineField({
          name: 'image',
          type: 'image',
          options: {hotspot: true},
          fields: [
            defineField({
              name: 'title',
              title: 'Title',
              type: 'string',
              description: 'Shown on the photo. Also used as the image alt text.',
            }),
            defineField({
              name: 'alt',
              title: 'Alt text',
              type: 'string',
              description: 'Used only when Title is empty.',
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: 'beforeImage',
      title: 'Before image',
      type: 'image',
      options: {hotspot: true},
      description: 'Optional. Together with After, shows the before/after slider on the project page.',
      fields: [
        defineField({
          name: 'title',
          title: 'Title',
          type: 'string',
          description: 'Used as the image alt text.',
        }),
        defineField({name: 'alt', title: 'Alt text', type: 'string', description: 'Used only when Title is empty.'}),
      ],
    }),
    defineField({
      name: 'afterImage',
      title: 'After image',
      type: 'image',
      options: {hotspot: true},
      description: 'Cover image. If empty, the first gallery photo is used instead.',
      fields: [
        defineField({
          name: 'title',
          title: 'Title',
          type: 'string',
          description: 'Used as the image alt text.',
        }),
        defineField({name: 'alt', title: 'Alt text', type: 'string', description: 'Used only when Title is empty.'}),
      ],
    }),
    defineField({
      name: 'featuredOnHome',
      title: 'Featured on homepage',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'homeTag',
      title: 'Homepage card tag',
      type: 'string',
      description: 'Short tag on homepage portfolio grid',
    }),
    defineField({name: 'homeMeta', title: 'Homepage card meta', type: 'string'}),
    defineField({
      name: 'sortOrder',
      title: 'Sort order',
      type: 'number',
      description: '1 = first, 2 = second, and so on. Empty or 0 goes to the end.',
    }),
  ],
  orderings: [
    {title: 'Sort order', name: 'sortOrderAsc', by: [{field: 'sortOrder', direction: 'asc'}]},
  ],
  preview: {
    select: {title: 'name', cats: 'category', media: 'afterImage', sortOrder: 'sortOrder'},
    prepare({title, cats, media, sortOrder}) {
      const catsText = Array.isArray(cats) ? cats.join(', ') : cats || ''
      const orderText = typeof sortOrder === 'number' && sortOrder > 0 ? `#${sortOrder}` : 'no order'
      return {title, subtitle: [orderText, catsText].filter(Boolean).join(' · '), media}
    },
  },
})
