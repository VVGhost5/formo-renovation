import {defineField, defineType} from 'sanity'
import {isShowedField} from './fields/isShowed'
import {labelAndPlaceholder} from './fields/formCopy'

export default defineType({
  name: 'hero',
  title: 'Homepage Hero',
  type: 'document',
  description: 'Single homepage hero — create one document and publish it.',
  fieldsets: [
    {name: 'form', title: 'Consultation form', options: {collapsible: true}},
  ],
  fields: [
    isShowedField(),
    defineField({
      name: 'locationLabel',
      title: 'Location label',
      type: 'string',
      description: 'Small line above the headline (e.g. Victoria & Vancouver Island)',
    }),
    defineField({
      name: 'titleLine1',
      title: 'Headline',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      rows: 4,
    }),
    defineField({
      name: 'primaryCtaLabel',
      title: 'Primary button label',
      type: 'string',
    }),
    defineField({
      name: 'secondaryCtaLabel',
      title: 'Secondary button label',
      type: 'string',
    }),
    defineField({
      name: 'formTitle',
      title: 'Form — title',
      type: 'string',
      fieldset: 'form',
    }),
    defineField({
      name: 'formSubtext',
      title: 'Form — subtext',
      type: 'string',
      fieldset: 'form',
    }),
    defineField({
      name: 'formNote',
      title: 'Form — footnote',
      type: 'string',
      fieldset: 'form',
    }),
    ...labelAndPlaceholder('name', 'Name', 'Name', 'Your name', 'form'),
    ...labelAndPlaceholder('phone', 'Phone', 'Phone number', '+1 (250) 000-0000', 'form'),
    ...labelAndPlaceholder('email', 'Email', 'Email', 'mymail@example.com', 'form'),
    ...labelAndPlaceholder(
      'propertyAddress',
      'Property address',
      'Property address',
      'Write your address, or describe your location',
      'form',
    ),
    ...labelAndPlaceholder('message', 'Message', 'Message (optional)', 'Describe your issue...', 'form'),
    defineField({
      name: 'backgroundImage',
      title: 'Background image',
      type: 'image',
      options: {hotspot: true},
      fields: [
        defineField({
          name: 'alt',
          type: 'string',
          title: 'Alternative text',
        }),
      ],
    }),
  ],
  preview: {
    select: {
      title: 'titleLine1',
      media: 'backgroundImage',
    },
    prepare({title, media}) {
      return {title: title || 'Homepage Hero', media}
    },
  },
})
