import {defineField, defineType} from 'sanity'
import {isShowedField} from './fields/isShowed'
import {labelAndPlaceholder} from './fields/formCopy'

export default defineType({
  name: 'siteSettings',
  title: 'Site Settings',
  type: 'document',
  fieldsets: [
    {name: 'general', title: 'General info'},
    {name: 'quickForm', title: 'Quick contact form', options: {collapsible: true}},
  ],
  fields: [
    defineField({
      name: 'formPrivacyNotice',
      title: 'Form privacy notice',
      type: 'text',
      rows: 3,
      fieldset: 'general',
      description:
        'Shown under every form. Keep the words “Privacy Policy” — they link to the privacy page.',
      initialValue:
        'We never share your details. By submitting, you agree to our Privacy Policy.',
    }),
    ...labelAndPlaceholder('quickName', 'Name', 'Name', 'Your name', 'quickForm'),
    ...labelAndPlaceholder('quickContact', 'Phone or email', 'Phone or Email', '+1 (250) 000-0000 or email', 'quickForm'),
    ...labelAndPlaceholder('quickMessage', 'Message', 'Tell us about your project', 'Describe your project briefly…', 'quickForm'),
    defineField({
      name: 'footerDescription',
      title: 'Footer description',
      type: 'text',
      rows: 3,
    }),
    defineField({name: 'phone', title: 'Phone', type: 'string'}),
    defineField({
      name: 'workingHours',
      title: 'Working hours',
      type: 'string',
      description:
        'Shown wherever hours appear on the site. e.g. Mon – Sat, 8:00 AM – 6:00 PM',
      initialValue: 'Mon – Sat, 8:00 AM – 6:00 PM',
    }),
    defineField({name: 'email', title: 'Email', type: 'string'}),
    defineField({
      name: 'emailNote',
      title: 'Email note',
      type: 'string',
      description: 'Shown under the email address in the contact drawer. e.g. Response within 1 business day',
      initialValue: 'Response within 1 business day',
    }),
    defineField({
      name: 'notificationEmail',
      title: 'Notification Email (receives all form submissions)',
      type: 'string',
    }),
    defineField({name: 'whatsapp', title: 'WhatsApp number', type: 'string'}),
    defineField({name: 'whatsappNote', title: 'WhatsApp note', type: 'string'}),
    defineField({name: 'serviceArea', title: 'Service area', type: 'string'}),
    defineField({name: 'serviceAreaNote', title: 'Service area note', type: 'string'}),
    defineField({name: 'instagramUrl', title: 'Instagram URL', type: 'url'}),
    defineField({name: 'facebookUrl', title: 'Facebook URL', type: 'url'}),
    defineField({name: 'houzzUrl', title: 'Houzz URL', type: 'url'}),
    defineField({name: 'homestarsUrl', title: 'HomeStars URL', type: 'url'}),
    isShowedField({
      name: 'testimonialsIsShowed',
      title: 'Homepage testimonials — is showed',
      description: 'Show the testimonials slider on the homepage.',
    }),
    defineField({
      name: 'testimonialsBackground',
      title: 'Homepage testimonials — background image',
      type: 'image',
      options: {hotspot: true},
      description: 'Optional background for the homepage testimonials section.',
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
    prepare() {
      return {title: 'Site Settings'}
    },
  },
})
