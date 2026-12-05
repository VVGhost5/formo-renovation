import {defineField} from 'sanity'

function withFieldset(fieldset) {
  return fieldset ? {fieldset} : {}
}

export function labelAndPlaceholder(name, title, label, placeholder, fieldset) {
  return [
    defineField({
      name: `${name}Label`,
      title: `${title} — label`,
      type: 'string',
      description: 'Leave out the asterisk. Required fields add it on the site.',
      initialValue: label,
      ...withFieldset(fieldset),
    }),
    defineField({
      name: `${name}Placeholder`,
      title: `${title} — placeholder`,
      type: 'string',
      initialValue: placeholder,
      ...withFieldset(fieldset),
    }),
  ]
}

export function labelOnly(name, title, label, fieldset) {
  return defineField({
    name: `${name}Label`,
    title: `${title} — label`,
    type: 'string',
    description: 'Leave out the asterisk. Required fields add it on the site.',
    initialValue: label,
    ...withFieldset(fieldset),
  })
}
