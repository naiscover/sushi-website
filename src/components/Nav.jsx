/** `home` is the path to the front page, empty when already on it. */
export default function Nav({ home = '', className = '' }) {
  return (
    <nav className={`nav ${className}`} aria-label="Main">
      <a className="brand" href={home || '#top'} aria-label="Hitofude, home">
        <span lang="ja" aria-hidden="true">一筆</span>
        <span>Hitofude</span>
      </a>
      <ul>
        <li><a href={`${home}#menu`}>Menu</a></li>
        <li><a href={`${home}#omakase`}>Omakase</a></li>
        <li><a href={`${home}#visit`}>Visit</a></li>
      </ul>
    </nav>
  )
}
