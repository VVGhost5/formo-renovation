import {defineField, defineType} from 'sanity'
import {isShowedField} from './fields/isShowed'
import {labelAndPlaceholder} from './fields/formCopy'

export default defineType({
  name: 'homeContact',
  title: 'Homepage — Contact',
  type: 'document',
  fieldsets: [
    {name: 'form', title: 'Form fields', options: {collapsible: true}},
  ],
  fields: [
    isShowedField({
      description: 'When off, this section is hidden on the homepage. Other pages still show the contact block.',
    }),
    defineField({name: 'eyebrow', title: 'Eyebrow', type: 'string', initialValue: 'Contact Us'}),
    defineField({name: 'headline', title: 'Headline', type: 'string'}),
    defineField({name: 'headlineEmphasis', title: 'Headline emphasis', type: 'string'}),
    defineField({name: 'lead', title: 'Lead text', type: 'text', rows: 3}),
    defineField({name: 'ctaLabel', title: 'CTA label', type: 'string'}),
    defineField({name: 'formTitle', title: 'Form title', type: 'string', fieldset: 'form'}),
    defineField({name: 'formSubtext', title: 'Form subtext', type: 'string', fieldset: 'form'}),
    ...labelAndPlaceholder('firstName', 'First name', 'First Name', 'John', 'form'),
    ...labelAndPlaceholder('lastName', 'Last name', 'Last Name', 'Smith', 'form'),
    ...labelAndPlaceholder('email', 'Email', 'Email', 'mymail@example.com', 'form'),
    ...labelAndPlaceholder('phone', 'Phone', 'Phone number', '+1 (250) 000-0000', 'form'),
    ...labelAndPlaceholder(
      'propertyAddress',
      'Property address',
      'Property address',
      'Write your address, or describe your location',
      'form',
    ),
    ...labelAndPlaceholder('service', 'Service', 'Service Interested In', 'Select a service…', 'form'),
    ...labelAndPlaceholder(
      'message',
      'Message',
      'Tell Us About Your Project',
      'Describe your project, location, timeline and any relevant details…',
      'form',
    ),
    defineField({name: 'photo', title: 'Side photo', type: 'image', options: {hotspot: true}}),
    defineField({name: 'photoAlt', title: 'Photo alt text', type: 'string'}),
  ],
  preview: {
    prepare() {
      return {title: 'Homepage — Contact'}
    },
  },
})
