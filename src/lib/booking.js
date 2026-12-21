// Bookings are emailed by Formspree (https://formspree.io). Create a form there
// and paste its ID here: the last part of https://formspree.io/f/abcdwxyz.
const FORM_ID = ''

export const PHONE = '03-0000-0000'

export const SEATINGS = [
  { id: '12:00', ja: '昼', name: 'Lunch', pieces: 'Ten pieces', price: 8800 },
  { id: '17:30', ja: '夕', name: 'Dinner', pieces: 'Sixteen pieces', price: 18000 },
  { id: '20:00', ja: '夜', name: 'Dinner', pieces: 'Sixteen pieces', price: 18000 }
]

export const yen = n => `¥${n.toLocaleString('en-US')}`
export const seats = n => `${n} ${n === 1 ? 'guest' : 'guests'}`

// Days are 'YYYY-MM-DD' strings, handled in UTC so no time zone can shift them.
const utc = iso => new Date(`${iso}T00:00:00Z`)
export const isoOf = (y, m, d) => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10)
/** Today at the counter, wherever the guest is. */
export const todayInTokyo = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Tokyo' })
export const isClosed = iso => utc(iso).getUTCDay() < 2 // Sunday and Monday
export const longDay = iso => utc(iso).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })

/** The month `offset` months after the one `today` is in, weeks starting on Monday. */
export function monthOf(today, offset) {
  const [y, m] = today.split('-').map(Number)
  const first = utc(isoOf(y, m - 1 + offset, 1))
  const count = new Date(Date.UTC(y, m + offset, 0)).getUTCDate()
  return {
    name: first.toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }),
    blanks: (first.getUTCDay() + 6) % 7,
    days: Array.from({ length: count }, (_, i) => isoOf(y, m - 1 + offset, i + 1))
  }
}

export function check({ day, time, name, phone }) {
  const errors = {}
  if (!day) errors.day = 'Pick a day.'
  if (!time) errors.time = 'Pick a time.'
  if (!name.trim()) errors.name = 'Tell us your name.'
  if (phone.replace(/\D/g, '').length < 7) errors.phone = 'Enter a phone number we can reach you on.'
  return errors
}

/** Emails the booking to the restaurant. Throws if it was not accepted. */
export async function sendBooking({ guests, day, time, name, phone, avoid, trap }, changed) {
  if (!FORM_ID) {
    // while developing, let the page be tried out; a live site must never pretend
    if (import.meta.env.DEV) return console.warn('Booking not sent: FORM_ID is empty in src/lib/booking.js')
    throw new Error('No FORM_ID set')
  }
  const seating = SEATINGS.find(s => s.id === time)
  const body = new FormData()
  const fields = {
    _subject: `${changed ? 'Changed booking' : 'Booking'}: ${name.trim()}, ${seats(guests)}, ${longDay(day)} ${time}`,
    _gotcha: trap, // hidden from people; Formspree drops anything that fills it in
    Name: name.trim(),
    Phone: phone.trim(),
    Guests: guests,
    Day: `${longDay(day)} (${day})`,
    Time: `${time}, ${seating.name.toLowerCase()}`,
    Total: yen(seating.price * guests),
    'Can’t eat': avoid.trim() || 'Nothing mentioned'
  }
  for (const [key, value] of Object.entries(fields)) body.append(key, value)
  const res = await fetch(`https://formspree.io/f/${FORM_ID}`, {
    method: 'POST', body, headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(15000)
  })
  if (!res.ok) throw new Error(`Formspree answered ${res.status}`)
}
