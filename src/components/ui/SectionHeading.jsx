import './SectionHeading.css'

function renderTitle(title) {
  if (typeof title !== 'string' || !title.trim()) {
    return title
  }

  let wordIndex = 0

  return title.split(/(\s+)/).map((token, index) => {
    if (!token) {
      return null
    }

    if (/^\s+$/.test(token)) {
      return token
    }

    const currentIndex = wordIndex
    wordIndex += 1

    return (
      <span
        key={`${index}-${token}`}
        className="section-head__word"
        style={{ '--word-index': currentIndex }}
      >
        {token}
      </span>
    )
  })
}

function SectionHeading({ eyebrow, title, description, level = 'h2' }) {
  const Heading = level

  return (
    <header className="section-head">
      {eyebrow ? <p className="section-head__eyebrow">{eyebrow}</p> : null}
      <Heading className="section-head__title">{renderTitle(title)}</Heading>
      {description ? <p className="section-head__text">{description}</p> : null}
    </header>
  )
}

export default SectionHeading
