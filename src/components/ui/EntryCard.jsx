export default function EntryCard({ category, title, desc, link, image, icon, linkLabel = 'View Live' }) {
    return (
        <div className="card group flex flex-col p-6 transition-all duration-300 hover:-translate-y-1 hover:border-accent dark:hover:border-accent-dark">
            {image ? <img src={image} alt="" loading="lazy" className="mb-5 aspect-[16/10] w-full rounded-xl object-cover" /> : icon && <span className="mb-5 grid h-12 w-12 place-items-center rounded-xl bg-accent-soft text-xl text-accent dark:bg-accent-dark-soft dark:text-accent-dark"><i className={icon} aria-hidden="true" /></span>}
            <span className="text-xs font-semibold uppercase tracking-wider text-accent dark:text-accent-dark mb-3">
                {category}
            </span>
            <h3 className="text-lg font-bold text-ink dark:text-ink-dark mb-2">{title}</h3>
            <p className="text-sm leading-relaxed text-ink-soft dark:text-ink-dark-soft mb-5 flex-1">
                {desc}
            </p>
            <a
                href={link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-semibold text-ink dark:text-ink-dark group-hover:text-accent dark:group-hover:text-accent-dark transition-colors"
            >
                {linkLabel}
                <i className="fa-solid fa-arrow-up-right-from-square text-xs"></i>
            </a>
        </div>
    )
}
