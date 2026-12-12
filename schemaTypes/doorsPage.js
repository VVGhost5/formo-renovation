import {defineField, defineType} from 'sanity'
import {labelAndPlaceholder} from './fields/formCopy'
import {DOOR_IMAGE_OPTIONS} from './objects/doorsCard'

const card = (title, description, imageKey) => ({_type: 'doorsCard', title, description, imageKey})

const residentialCards = [
  card('Front Entry Door', 'Make a welcoming first impression with a front entrance that suits your home.', 'front-entry'),
  card('Patio Door', 'Connect your living space and garden with sliding, French or bi-fold door options.', 'patio-door'),
  card('Sliding Closet Door', 'Make everyday storage easier with doors chosen to fit your room and opening.', 'closet-door'),
  card('Interior Door', 'Bring a consistent look to bedrooms, hallways and the spaces in between.', 'interior-door'),
  card('Door Glass Insert', 'Refresh the look of an existing entrance with a decorative or privacy glass insert.', 'glass-insert'),
  card('Garage Door', 'Explore replacement and new installation options for your garage entrance.', 'garage-door'),
]

const commercialCards = [
  card('Commercial Door', 'Door installation and replacement for offices, shops and other commercial spaces.', 'commercial-door'),
  card('Commercial Glass Entry Door', 'Create a bright, welcoming entrance with commercial glass and aluminum doors.', 'storefront-door'),
  card('Commercial Fire-Rated Door', 'Discuss the specified fire rating, hardware and requirements for your project.', 'fire-rated-door'),
  card('Industrial Door', 'Explore door options suited to your building, access needs and day-to-day use.', 'industrial-door'),
]

const repairCards = [
  card('Entry Door Repair', 'Help with sticking doors, worn hinges, handles and everyday opening problems.', 'front-entry'),
  card('Exterior Door Repair', 'Discuss drafts, weather seals, alignment and damage around your outside entrance.', 'glass-insert'),
  card('Interior Door Repair', 'Get bedroom, hallway and other interior doors moving and closing smoothly again.', 'interior-door'),
  card('Patio Door Repair', 'Ask about difficult sliding, damaged tracks, rollers, locks and weather sealing.', 'patio-door'),
  card('Commercial Door Repair', 'Help with closers, hinges, hardware and daily access to your business.', 'commercial-door'),
  card('Storefront Door Repair', 'Discuss alignment, handles and closing problems with your glass storefront entrance.', 'storefront-door'),
  card('Residential Garage Door Repair', 'Tell us about noise, movement, hardware or opening issues with your garage door.', 'garage-door'),
  card('Commercial Garage Door Repair', 'Explore repair options for overhead doors serving a workshop or commercial property.', 'industrial-door'),
]

const step = (title, description) => ({_type: 'processStep', title, description})
const highlight = (title, description, icon, target, cta) => ({
  _type: 'doorsHighlight',
  title,
  description,
  icon,
  target,
  cta,
})
const overviewItem = (id, title, description, imageKey, items) => ({
  _type: 'doorsOverviewItem',
  id,
  title,
  description,
  imageKey,
  items,
})
const faqItem = (question, answer) => ({_type: 'doorsFaqItem', question, answer})

export default defineType({
  name: 'doorsPage',
  title: 'Doors Page',
  type: 'document',
  fieldsets: [
    {name: 'hero', title: 'Hero', options: {collapsible: true}},
    {name: 'highlights', title: 'Service cards', options: {collapsible: true, collapsed: true}},
    {name: 'overview', title: 'Services overview', options: {collapsible: true, collapsed: true}},
    {name: 'areas', title: 'Service areas', options: {collapsible: true, collapsed: true}},
    {name: 'why', title: 'Why choose us', options: {collapsible: true, collapsed: true}},
    {name: 'faq', title: 'FAQ', options: {collapsible: true, collapsed: true}},
    {name: 'estimate', title: 'Estimate panel', options: {collapsible: true, collapsed: true}},
    {name: 'residential', title: 'Residential', options: {collapsible: true, collapsed: true}},
    {name: 'commercial', title: 'Commercial', options: {collapsible: true, collapsed: true}},
    {name: 'repairs', title: 'Repairs', options: {collapsible: true, collapsed: true}},
    {name: 'process', title: 'Process', options: {collapsible: true, collapsed: true}},
  ],
  fields: [
    defineField({
      name: 'pageSeo',
      title: 'Page SEO',
      type: 'pageSeo',
      description: 'Meta title and description for /services/doors/',
      initialValue: {
        title: 'Door Repair & Installation in Victoria, BC | Formo',
        description:
          'Door repair in Victoria, BC for exterior, interior, patio and sliding doors. Frame, jamb and hardware repairs, plus installation and replacement. Free estimate.',
      },
    }),

    defineField({name: 'heroEyebrow', title: 'Eyebrow', type: 'string', fieldset: 'hero', initialValue: 'Victoria & Vancouver Island'}),
    defineField({name: 'heroTitleBefore', title: 'Title — first line', type: 'string', fieldset: 'hero', initialValue: 'Door Repair & Installation'}),
    defineField({name: 'heroTitleEmphasis', title: 'Title — emphasis line', type: 'string', fieldset: 'hero', initialValue: 'in Victoria, BC'}),
    defineField({name: 'heroSubtitle', title: 'Subtitle', type: 'text', rows: 3, fieldset: 'hero', initialValue: 'We repair and replace exterior, interior, patio and sliding doors in Victoria, BC, including frames, jambs, locks, rollers and weatherstripping.'}),
    defineField({name: 'heroPrimaryCtaLabel', title: 'Primary button', type: 'string', fieldset: 'hero', initialValue: 'Get a free estimate'}),
    defineField({name: 'heroSecondaryCtaLabel', title: 'Secondary link', type: 'string', fieldset: 'hero', initialValue: 'Explore doors'}),
    defineField({name: 'heroImageAlt', title: 'Hero image alt', type: 'string', fieldset: 'hero', initialValue: 'Architectural concept: a modern West Coast home with cedar siding and a charcoal entry door'}),
    defineField({name: 'heroCaption', title: 'Hero caption', type: 'string', fieldset: 'hero', initialValue: 'Made for the way you live.'}),

    defineField({
      name: 'highlightCards',
      title: 'Service cards',
      type: 'array',
      fieldset: 'highlights',
      of: [{
        type: 'object',
        name: 'doorsHighlight',
        fields: [
          defineField({name: 'title', title: 'Title', type: 'string', validation: (R) => R.required()}),
          defineField({name: 'description', title: 'Description', type: 'text', rows: 3}),
          defineField({name: 'icon', title: 'Icon class', type: 'string', description: 'Font Awesome classes, e.g. fa-solid fa-wrench'}),
          defineField({name: 'target', title: 'Scroll target id', type: 'string'}),
          defineField({name: 'cta', title: 'Button label', type: 'string'}),
        ],
        preview: {select: {title: 'title', subtitle: 'cta'}},
      }],
      initialValue: [
        highlight('Door Repair', 'Door adjustments, alignment and repairs for doors that stick, scrape or will not close, including locks, handles and weatherstripping.', 'fa-solid fa-wrench', 'door-services', 'See door repairs'),
        highlight('Door Installation & Replacement', 'Supply and installation of front, exterior and interior doors, including replacement of the door and frame together.', 'fa-solid fa-door-open', 'front-and-exterior-doors', 'See installation'),
        highlight('Patio & Sliding Doors', 'Repairs for patio and sliding doors that stick or will not glide, including rollers, tracks and locks, plus new installation.', 'fa-solid fa-arrows-left-right', 'patio-sliding-doors', 'See patio doors'),
        highlight('Door Frame & Threshold Repair', 'Repair or replace rotten, broken or loose door frames, jambs and thresholds on exterior and interior openings.', 'fa-solid fa-hammer', 'door-frames', 'See frame repair'),
      ],
    }),

    defineField({name: 'overviewEyebrow', title: 'Eyebrow', type: 'string', fieldset: 'overview', initialValue: 'Services overview'}),
    defineField({name: 'overviewTitle', title: 'Title', type: 'string', fieldset: 'overview', initialValue: 'Door services in Victoria'}),
    defineField({
      name: 'overviewItems',
      title: 'Overview blocks',
      type: 'array',
      fieldset: 'overview',
      of: [{
        type: 'object',
        name: 'doorsOverviewItem',
        fields: [
          defineField({name: 'id', title: 'Anchor id', type: 'string'}),
          defineField({name: 'title', title: 'Title', type: 'string', validation: (R) => R.required()}),
          defineField({name: 'description', title: 'Description', type: 'text', rows: 4}),
          defineField({
            name: 'imageKey',
            title: 'Image',
            type: 'string',
            options: {list: DOOR_IMAGE_OPTIONS, layout: 'dropdown'},
          }),
          defineField({
            name: 'items',
            title: 'Service list',
            type: 'array',
            of: [{type: 'string'}],
          }),
        ],
        preview: {select: {title: 'title', subtitle: 'id'}},
      }],
      initialValue: [
        overviewItem(
          'door-services',
          'Door Repair',
          'A door that sticks, scrapes, or will not latch can often be put right without replacing the slab. We realign the door, adjust the hinges, and repair locks, handles, and weatherstripping so it opens easily and seals again.',
          'front-entry',
          [
            'Entry door repair',
            'Exterior door repair',
            'Interior door repair',
            'Patio door repair',
            'Commercial and storefront door repair',
          ],
        ),
        overviewItem(
          'front-and-exterior-doors',
          'Door Installation & Replacement',
          'When the slab is warped, damaged, or the wrong fit for the opening, we supply and install a new door. Front, exterior, and interior doors can be replaced on their own, or together with the frame when the opening needs it.',
          'glass-insert',
          [
            'Front entry door installation',
            'Exterior door replacement',
            'Interior door installation',
            'Door and frame replacement',
            'Glass insert replacement',
          ],
        ),
        overviewItem(
          'patio-sliding-doors',
          'Patio & Sliding Doors',
          'A patio or sliding door that drags, jumps the track, or will not lock is usually a roller, track, or alignment problem. We repair those parts, and install a new sliding, French, or bi-fold door when the old one is worn out.',
          'patio-door',
          [
            'Sliding door roller replacement',
            'Track repair and realignment',
            'Patio door lock repair',
            'Weather seal replacement',
            'French and bi-fold door installation',
            'Sliding door replacement',
          ],
        ),
        overviewItem(
          'door-frames',
          'Door Frame & Threshold Repair',
          'Rot, impact, or a loose jamb will keep a sound door from closing. We repair or replace door frames, jambs, and thresholds on exterior and interior openings, and replace only the part that will not hold.',
          'interior-door',
          [
            'Rotten door frame repair',
            'Door jamb repair and replacement',
            'Loose or broken frame repair',
            'Threshold replacement',
            'Exterior opening repair',
            'Interior frame repair',
          ],
        ),
      ],
    }),

    defineField({name: 'areasEyebrow', title: 'Eyebrow', type: 'string', fieldset: 'areas', initialValue: 'Service area'}),
    defineField({name: 'areasTitle', title: 'Title', type: 'string', fieldset: 'areas', initialValue: 'Door repair across Victoria and Vancouver Island'}),
    defineField({
      name: 'areasBody',
      title: 'Body',
      type: 'text',
      rows: 3,
      fieldset: 'areas',
      initialValue: 'Formo is based in Victoria, BC. Free on-site assessments are available within 60 km of Victoria, with no travel charge. For the right project, the team also travels farther on Vancouver Island.',
    }),
    defineField({
      name: 'serviceAreas',
      title: 'Areas',
      type: 'array',
      of: [{type: 'string'}],
      fieldset: 'areas',
      initialValue: ['Sooke', 'Duncan', 'Sidney', 'Colwood', 'Oak Bay', 'Langford', 'Mill Bay', 'Victoria', 'View Royal', 'Cobble Hill', 'Cordova Bay', 'Saanich Core', 'Brentwood Bay', 'North Saanich', 'Shawnigan Lake', 'Central Saanich', 'Esquimalt', 'Metchosin', 'Royal Oak'],
    }),

    defineField({name: 'whyEyebrow', title: 'Eyebrow', type: 'string', fieldset: 'why', initialValue: 'Why Formo'}),
    defineField({name: 'whyTitle', title: 'Title', type: 'string', fieldset: 'why', initialValue: 'Why homeowners call Formo for door repair'}),
    defineField({
      name: 'whyPoints',
      title: 'Points',
      type: 'array',
      of: [{type: 'processStep'}],
      fieldset: 'why',
      initialValue: [
        step('Renovation experience', '10+ years of renovation experience and 150+ completed projects on Vancouver Island.'),
        step('A written estimate', 'A written estimate within 72 hours, after the opening and the scope are clear.'),
        step('6-month workmanship warranty', 'A 6-month workmanship warranty on door repair and installation. Manufacturer warranties on doors and hardware are separate.'),
      ],
    }),

    defineField({name: 'faqEyebrow', title: 'Eyebrow', type: 'string', fieldset: 'faq', initialValue: 'FAQ'}),
    defineField({name: 'faqTitle', title: 'Title', type: 'string', fieldset: 'faq', initialValue: 'Frequently asked questions'}),
    defineField({name: 'faqTitleEmphasis', title: 'Title emphasis', type: 'string', fieldset: 'faq', initialValue: ''}),
    defineField({name: 'faqSub', title: 'Sub text', type: 'text', rows: 2, fieldset: 'faq', initialValue: ''}),
    defineField({
      name: 'faqItems',
      title: 'Questions',
      type: 'array',
      fieldset: 'faq',
      of: [{
        type: 'object',
        name: 'doorsFaqItem',
        fields: [
          defineField({name: 'question', title: 'Question', type: 'string', validation: (R) => R.required()}),
          defineField({name: 'answer', title: 'Answer', type: 'text', rows: 4}),
        ],
        preview: {select: {title: 'question'}},
      }],
      initialValue: [
        faqItem('Should I repair or replace my door?', 'Many door problems can be fixed without a new door. We look at the slab, frame, and hardware and recommend the option that will hold up.'),
        faqItem('Why does my door stick or not close?', 'Worn hinges, misalignment, swollen wood, and a shifted frame are the usual causes. An adjustment fixes many of them. A damaged frame or jamb may need repair or replacement.'),
        faqItem('Can you repair a rotten door frame?', 'Often, yes, when the rot is local. If the frame, jamb, or threshold is too far gone, we replace that part instead of the whole door.'),
        faqItem('Do you offer free estimates?', 'Yes. Send a short description and photos, and we will reply. If the door needs a look on site, we arrange that at no cost within our Victoria service area.'),
        faqItem('Is the work covered by a warranty?', 'Yes. Door repair and installation include a 6-month workmanship warranty. If something we did fails in that period, we come back and fix it. Warranties from the door or hardware manufacturer are separate and depend on the product.'),
        faqItem('Do you offer emergency opening for building doors?', 'No. We do not provide emergency opening for building doors. For that, look for another service. If your keys are locked inside a vehicle, see Vehicle Lockout Assistance.'),
      ],
    }),

    defineField({name: 'estimateEyebrow', title: 'Eyebrow', type: 'string', fieldset: 'estimate', initialValue: 'Your project starts here'}),
    defineField({name: 'estimateTitle', title: 'Title', type: 'string', fieldset: 'estimate', initialValue: 'Let’s talk doors.'}),
    defineField({name: 'estimateLead', title: 'Lead', type: 'string', fieldset: 'estimate', initialValue: 'A few details. A clear next step.'}),
    defineField({name: 'estimateSubmitLabel', title: 'Submit button', type: 'string', fieldset: 'estimate', initialValue: 'Request a free estimate'}),
    ...labelAndPlaceholder('estimateName', 'Name', 'Name', 'Your name', 'estimate'),
    ...labelAndPlaceholder('estimateEmail', 'Email', 'Email', 'mymail@example.com', 'estimate'),
    ...labelAndPlaceholder('estimatePhone', 'Phone', 'Phone number', '+1 (250) 000-0000', 'estimate'),
    ...labelAndPlaceholder('estimateService', 'Service', 'Service', 'Select a service', 'estimate'),
    ...labelAndPlaceholder('estimateMessage', 'Project details', 'Project details', 'Describe your issue...', 'estimate'),

    defineField({name: 'residentialEyebrow', title: 'Eyebrow', type: 'string', fieldset: 'residential', initialValue: 'For your home'}),
    defineField({name: 'residentialTitleBefore', title: 'Title — first line', type: 'string', fieldset: 'residential', initialValue: 'Make yourself'}),
    defineField({name: 'residentialTitleEmphasis', title: 'Title — emphasis', type: 'string', fieldset: 'residential', initialValue: 'at home.'}),
    defineField({name: 'residentialLead', title: 'Lead', type: 'text', rows: 2, fieldset: 'residential', initialValue: 'New installations and replacements.\nFrom the front step to the back garden.'}),
    defineField({name: 'catalogResidentialLabel', title: 'Catalog nav — residential', type: 'string', fieldset: 'residential', initialValue: 'Residential'}),
    defineField({name: 'catalogCommercialLabel', title: 'Catalog nav — commercial', type: 'string', fieldset: 'residential', initialValue: 'Commercial & industrial'}),
    defineField({name: 'catalogRepairsLabel', title: 'Catalog nav — repairs', type: 'string', fieldset: 'residential', initialValue: 'Door repairs'}),
    defineField({name: 'residentialWideAlt', title: 'Wide photo alt', type: 'string', fieldset: 'residential', initialValue: 'Sliding glass patio doors connecting a living room to a leafy garden'}),
    defineField({name: 'residentialWideCaption', title: 'Wide photo caption', type: 'string', fieldset: 'residential', initialValue: 'Open up\nthe possibilities.'}),
    defineField({
      name: 'residentialCards',
      title: 'Residential cards',
      type: 'array',
      of: [{type: 'doorsCard'}],
      fieldset: 'residential',
      initialValue: residentialCards,
    }),

    defineField({name: 'commercialEyebrow', title: 'Eyebrow', type: 'string', fieldset: 'commercial', initialValue: 'For your business'}),
    defineField({name: 'commercialTitleBefore', title: 'Title — first line', type: 'string', fieldset: 'commercial', initialValue: 'A better entrance.'}),
    defineField({name: 'commercialTitleEmphasis', title: 'Title — emphasis', type: 'string', fieldset: 'commercial', initialValue: 'For every business.'}),
    defineField({
      name: 'commercialLead',
      title: 'Lead',
      type: 'text',
      rows: 3,
      fieldset: 'commercial',
      initialValue: 'Entrances that welcome customers. Doors that work with your space. Explore installation options for commercial and industrial properties in Victoria.',
    }),
    defineField({name: 'commercialCtaLabel', title: 'Button label', type: 'string', fieldset: 'commercial', initialValue: 'Discuss your project'}),
    defineField({name: 'commercialCtaService', title: 'Button preselects service', type: 'string', fieldset: 'commercial', initialValue: 'Commercial Door'}),
    defineField({name: 'commercialImageAlt', title: 'Image alt', type: 'string', fieldset: 'commercial', initialValue: 'Contemporary commercial glass entry doors in dark aluminum frames'}),
    defineField({
      name: 'commercialCards',
      title: 'Commercial cards',
      type: 'array',
      of: [{type: 'doorsCard'}],
      fieldset: 'commercial',
      initialValue: commercialCards,
    }),

    defineField({name: 'repairsEyebrow', title: 'Eyebrow', type: 'string', fieldset: 'repairs', initialValue: 'Door repairs'}),
    defineField({name: 'repairsTitleBefore', title: 'Title — first line', type: 'string', fieldset: 'repairs', initialValue: 'Not quite right?'}),
    defineField({name: 'repairsTitleEmphasis', title: 'Title — emphasis', type: 'string', fieldset: 'repairs', initialValue: 'Let’s fix that.'}),
    defineField({name: 'repairsLead', title: 'Lead', type: 'text', rows: 2, fieldset: 'repairs', initialValue: 'Sticking, scraping, damaged or difficult to close?\nChoose your door type to start a repair enquiry.'}),
    defineField({
      name: 'repairCards',
      title: 'Repair cards',
      type: 'array',
      of: [{type: 'doorsCard'}],
      fieldset: 'repairs',
      initialValue: repairCards,
    }),
    defineField({name: 'emergencyEyebrow', title: 'Emergency eyebrow', type: 'string', fieldset: 'repairs', initialValue: 'Need a hand?'}),
    defineField({name: 'emergencyTitle', title: 'Emergency title', type: 'string', fieldset: 'repairs', initialValue: 'Ask about emergency garage door repair.'}),
    defineField({name: 'emergencyLead', title: 'Emergency lead', type: 'string', fieldset: 'repairs', initialValue: 'Tell us what happened and confirm the next available appointment.'}),
    defineField({name: 'emergencyCtaLabel', title: 'Emergency button', type: 'string', fieldset: 'repairs', initialValue: 'Request assistance'}),
    defineField({name: 'emergencyService', title: 'Emergency service name', type: 'string', fieldset: 'repairs', initialValue: 'Emergency Garage Door Repair'}),

    defineField({name: 'processEyebrow', title: 'Eyebrow', type: 'string', fieldset: 'process', initialValue: 'Our process'}),
    defineField({name: 'processTitleBefore', title: 'Title — first line', type: 'string', fieldset: 'process', initialValue: 'Three steps to solve your door issue'}),
    defineField({name: 'processTitleEmphasis', title: 'Title — emphasis', type: 'string', fieldset: 'process', initialValue: ''}),
    defineField({name: 'processLead', title: 'Lead', type: 'text', rows: 3, fieldset: 'process', initialValue: ''}),
    defineField({
      name: 'processSteps',
      title: 'Steps',
      type: 'array',
      of: [{type: 'processStep'}],
      fieldset: 'process',
      initialValue: [
        step('Consultation & assessment', 'Talk through your project, then assess the opening, measurements and scope on site.'),
        step('A clear, written estimate', 'Review materials, labour and timing before agreeing on the work and signing a contract. The written estimate is ready within 72 hours.'),
        step('Installation & quality checks', 'Coordinate the work, check the details and finish with a walkthrough of the completed project.'),
      ],
    }),
    defineField({
      name: 'proofStats',
      title: 'Proof stats',
      type: 'array',
      of: [{
        type: 'object',
        name: 'doorsProofStat',
        fields: [
          defineField({name: 'value', title: 'Value', type: 'string'}),
          defineField({name: 'label', title: 'Label', type: 'string'}),
        ],
        preview: {select: {title: 'value', subtitle: 'label'}},
      }],
      fieldset: 'process',
      initialValue: [
        {_type: 'doorsProofStat', value: '10+', label: 'Years of renovation experience'},
        {_type: 'doorsProofStat', value: '150+', label: 'Renovation projects completed'},
        {_type: 'doorsProofStat', value: 'Victoria &\nVancouver Island', label: 'Our home. Our service area.'},
      ],
    }),
    defineField({name: 'proofLinkLabel', title: 'Proof link label', type: 'string', fieldset: 'process', initialValue: 'Meet our renovation clients'}),
    defineField({name: 'proofLinkHref', title: 'Proof link', type: 'string', fieldset: 'process', initialValue: '/reviews/'}),
  ],
  preview: {
    prepare() {
      return {title: 'Doors'}
    },
  },
})
