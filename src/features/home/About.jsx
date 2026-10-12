import { useEffect, useRef } from 'react'
import personImg from '../../assets/my.jpg'
import SectionTitle from '../../components/ui/SectionTitle'
import { Link } from 'react-router-dom'

const infoItems = [
    { label: 'Name', value: 'Adil Hassan' },
    { label: 'Experience', value: '2+ Years' },
    { label: 'Location', value: 'Pakistan' },
    { label: 'Availability', value: 'Available', highlight: true },
]

const skills = [
    { name: 'React.jsx', percent: 90 },
    { name: 'Node.js / Express', percent: 85 },
    { name: 'MongoDB', percent: 80 },
]

export default function About({ compact = false }) {
    const skillsRef = useRef(null)

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const fills = skillsRef.current.querySelectorAll('[data-skill-fill]')
                        fills.forEach(fill => {
                            fill.style.width = fill.getAttribute('data-width')
                        })
                        observer.disconnect() // animate only once
                    }
                })
            },
            { threshold: 0.3 }
        )

        if (skillsRef.current) {
            observer.observe(skillsRef.current)
        }

        return () => observer.disconnect()
    }, [])

    if (compact) {
        return <section id="about" className="section bg-surface-soft dark:bg-surface-dark-soft">
            <div className="container-page">
                <SectionTitle heading="A little" accent="About Me" />
                <div className="mx-auto grid max-w-5xl items-center gap-10 md:grid-cols-[240px_1fr]">
                    <img src={personImg} alt="Adil Hassan, full-stack web developer" loading="lazy" className="mx-auto aspect-square w-56 rounded-3xl object-cover shadow-card dark:shadow-card-dark" />
                    <div><p className="section-eyebrow">Adil Hassan · Faisalabad, Pakistan</p><h2 className="text-2xl font-extrabold text-ink dark:text-ink-dark md:text-3xl">I build useful web experiences from idea to launch.</h2><p className="mt-4 max-w-2xl leading-7 text-ink-soft dark:text-ink-dark-soft">I work across React interfaces and Node.js backends, with a focus on clear design, reliable behavior, and practical products. Explore my background, skills, and approach on the full About page.</p><Link to="/about" className="btn-primary mt-6">More about me<i className="fa-solid fa-arrow-right text-xs" /></Link></div>
                </div>
            </div>
        </section>
    }

    return (
        <section id="about" className="section bg-surface-soft dark:bg-surface-dark-soft">
            <div className="container-page">
                <SectionTitle heading="About" accent="Me" />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-14 items-center">
                    <div className="flex justify-center md:justify-start">
                        <div className="relative">
                            <div className="absolute -inset-3 rounded-2xl border-2 border-accent/30 dark:border-accent-dark/30" />
                            <img
                                src={personImg}
                                alt="Adil Hassan (adil12hassan) - MERN Stack Web Developer in Pakistan"
                                loading="lazy"
                                className="relative rounded-2xl w-full max-w-sm h-auto object-cover shadow-card dark:shadow-card-dark"
                            />
                        </div>
                    </div>

                    <div>
                        <p className="text-accent dark:text-accent-dark font-semibold text-sm mb-2">Who Am I?</p>
                        <h2 className="text-2xl md:text-3xl font-bold text-ink dark:text-ink-dark mb-4">
                            Adil Hassan — <span className="text-accent dark:text-accent-dark">Full-Stack Web Developer</span>
                        </h2>
                        <p className="text-ink-soft dark:text-ink-dark-soft leading-relaxed mb-8">
                            I am Adil Hassan, also known as adil12hassan, a web developer based in Faisalabad, Pakistan. I build responsive websites and full-stack web applications with React, Node.js, Express, and MongoDB, with a focus on clear design and practical user experiences.
                        </p>

                        <div className="grid grid-cols-2 gap-4 mb-8">
                            {infoItems.map((item) => (
                                <div key={item.label}>
                                    <span className="block text-xs uppercase tracking-wider text-ink-muted dark:text-ink-dark-muted">{item.label}</span>
                                    <span className={`block font-semibold mt-0.5 ${item.highlight ? 'text-emerald-600 dark:text-emerald-400' : 'text-ink dark:text-ink-dark'}`}>
                                        {item.value}
                                    </span>
                                </div>
                            ))}
                        </div>

                        <div ref={skillsRef} className="space-y-5">
                            {skills.map((skill) => (
                                <div key={skill.name}>
                                    <div className="flex justify-between text-sm mb-1.5">
                                        <span className="font-medium text-ink dark:text-ink-dark">{skill.name}</span>
                                        <span className="text-ink-muted dark:text-ink-dark-muted">{skill.percent}%</span>
                                    </div>
                                    <div className="h-2 rounded-full bg-border dark:bg-border-dark overflow-hidden">
                                        <div
                                            data-skill-fill
                                            data-width={`${skill.percent}%`}
                                            style={{ width: '0%' }}
                                            className="h-full rounded-full bg-accent dark:bg-accent-dark transition-[width] duration-1000 ease-out"
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="mt-10 rounded-2xl border border-border bg-surface-soft p-6 dark:border-border-dark dark:bg-surface-dark">
                            <h3 className="text-lg font-bold text-ink dark:text-ink-dark">How I approach the work</h3>
                            <p className="mt-2 leading-7 text-ink-soft dark:text-ink-dark-soft">I start with the people using the product and the job it needs to do. Then I shape a responsive interface, connect it to a dependable backend, and refine the details so the result feels straightforward to use.</p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}
