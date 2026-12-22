// The facts search engines read, built from the same data the pages show.
import { PHONE } from './booking.js'
import { ITEMS } from './menu.js'

const SITE = 'https://naiscover.github.io/sushi-website/'
const open = (opens, closes) => ({
  '@type': 'OpeningHoursSpecification',
  dayOfWeek: ['Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  opens, closes
})

export const business = {
  '@context': 'https://schema.org',
  '@type': 'Restaurant',
  '@id': `${SITE}#restaurant`,
  name: 'Hitofude',
  alternateName: '一筆',
  description: 'A sushi counter in Tokyo serving omakase at lunch and dinner.',
  url: SITE,
  image: `${SITE}img/hands.webp`,
  telephone: `+81-${PHONE.slice(1)}`,
  servesCuisine: ['Sushi', 'Japanese'],
  priceRange: '¥8,800 to ¥18,000',
  currenciesAccepted: 'JPY',
  paymentAccepted: 'Cash, credit card',
  acceptsReservations: `${SITE}reserve.html`,
  address: { '@type': 'PostalAddress', streetAddress: '1-2-3 Example, Chuo-ku', addressLocality: 'Tokyo', addressCountry: 'JP' },
  openingHoursSpecification: [open('12:00', '14:00'), open('17:30', '22:00')],
  hasMenu: {
    '@type': 'Menu',
    url: `${SITE}#menu`,
    hasMenuItem: ITEMS.map(({ name, what, note, price }) => ({
      '@type': 'MenuItem',
      name,
      description: `${what[0]}. ${note[0]}`,
      offers: { '@type': 'Offer', price: price.replace(/\D/g, ''), priceCurrency: 'JPY' }
    }))
  }
}
