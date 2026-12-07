import {defineField, defineType} from 'sanity'
import {labelAndPlaceholder, labelOnly} from './fields/formCopy'

export default defineType({
  name: 'contactsPage',
  title: 'Contacts Page',
  type: 'document',
  fieldsets: [
    {name: 'form', title: 'Form fields', options: {collapsible: true}},
  ],
  fields: [
    defineField({name: 'eyebrow', title: 'Eyebrow', type: 'string'}),
    defineField({name: 'titleBefore', title: 'Title — before emphasis', type: 'string'}),
    defineField({name: 'titleEmphasis', title: 'Title — emphasis', type: 'string'}),
    defineField({name: 'description', title: 'Description', type: 'text', rows: 3}),
    defineField({name: 'heroImage', title: 'Hero background', type: 'image', options: {hotspot: true}}),
    defineField({name: 'formEyebrow', title: 'Form eyebrow', type: 'string', fieldset: 'form'}),
    defineField({name: 'formTitleBefore', title: 'Form title — before emphasis', type: 'string', fieldset: 'form'}),
    defineField({name: 'formTitleEmphasis', title: 'Form title — emphasis', type: 'string', fieldset: 'form'}),
    defineField({name: 'formSubtext', title: 'Form subtext', type: 'text', rows: 2, fieldset: 'form'}),
    ...labelAndPlaceholder('firstName', 'First name', 'First Name', 'John', 'form'),
    ...labelAndPlaceholder('lastName', 'Last name', 'Last Name', 'Smith', 'form'),
    ...labelAndPlaceholder('email', 'Email', 'Email', 'mymail@example.com', 'form'),
    ...labelAndPlaceholder('phone', 'Phone', 'Phone number', '+1 (250) 000-0000', 'form'),
    ...labelAndPlaceholder('location', 'Project location', 'Project Location', 'e.g. Fairfield, Victoria, BC', 'form'),
    ...labelAndPlaceholder(
      'propertyAddress',
      'Property address',
      'Property address',
      'Write your address, or describe your location',
      'form',
    ),
    labelOnly('services', 'Services', "Services You're Interested In", 'form'),
    labelOnly('budget', 'Budget', 'Approximate Budget', 'form'),
    ...labelAndPlaceholder('startDate', 'Start date', 'Ideal Start Date', 'e.g. September 2025, ASAP, or flexible', 'form'),
    ...labelAndPlaceholder(
      'message',
      'Message',
      'Tell Us About Your Project',
      "Describe your project — what you'd like to change, your goals, any specific materials or styles in mind…",
      'form',
    ),
    ...labelAndPlaceholder('source', 'Referral source', 'How Did You Hear About Us?', 'Select an option…', 'form'),
  ],
  preview: {
    prepare() {
      return {title: 'Contacts Page'}
    },
  },
})
