// Bookings are emailed by Formspree (https://formspree.io). Create a form there
// and paste its ID here: the last part of https://formspree.io/f/abcdwxyz.
// While it is empty the page is a demo: nothing is sent, and it says so.
const FORM_ID = ''
export const DEMO = !FORM_ID

export const PHONE = '03-0000-0000'

export const SEATINGS = [
  { id: '12:00', ja: '昼', name: 'Lunch', nameJa: 'ランチ', pieces: ['Ten pieces', '十貫'], price: 8800 },
  { id: '17:30', ja: '夕', name: 'Dinner', nameJa: 'ディナー', pieces: ['Sixteen pieces', '十六貫'], price: 18000 },
  { id: '20:00', ja: '夜', name: 'Dinner', nameJa: 'ディナー', pieces: ['Sixteen pieces', '十六貫'], price: 18000 }
]

export const yen = n => `¥${n.toLocaleString('en-US')}`
export const seats = n => `${n} ${n === 1 ? 'guest' : 'guests'}`

// Days are 'YYYY-MM-DD' strings, handled in UTC so no time zone can shift them.
const utc = iso => new Date(`${iso}T00:00:00Z`)
export const isoOf = (y, m, d) => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10)
/** Today at the counter, wherever the guest is. */
export const todayInTokyo = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Tokyo' })
export const isClosed = iso => utc(iso).getUTCDay() < 2 // Sunday and Monday
export const longDay = (iso, locale = 'en-GB') => utc(iso).toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })

/** The month `offset` months after the one `today` is in, weeks starting on Monday. */
export function monthOf(today, offset, locale) {
  const [y, m] = today.split('-').map(Number)
  const first = utc(isoOf(y, m - 1 + offset, 1))
  const count = new Date(Date.UTC(y, m + offset, 0)).getUTCDate()
  return {
    name: first.toLocaleDateString(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }),
    blanks: (first.getUTCDay() + 6) % 7,
    days: Array.from({ length: count }, (_, i) => isoOf(y, m - 1 + offset, i + 1))
  }
}

export function check({ day, time, name, phone }) {
  const errors = {}
  if (!day) errors.day = ['Pick a day.', '日をお選びください。']
  if (!time) errors.time = ['Pick a time.', '時間をお選びください。']
  if (!name.trim()) errors.name = ['Tell us your name.', 'お名前をご記入ください。']
  if (phone.replace(/\D/g, '').length < 7) errors.phone = ['Enter a phone number we can reach you on.', 'ご連絡のつく電話番号をご記入ください。']
  return errors
}

/** Emails the booking to the restaurant. Throws if it was not accepted. */
export async function sendBooking({ guests, day, time, name, phone, avoid, trap }, changed) {
  if (DEMO) return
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
