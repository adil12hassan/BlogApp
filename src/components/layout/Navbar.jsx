import { useState, useEffect, useRef } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import ThemeToggle from '../ui/ThemeToggle'
import { useUserAuth } from '../../features/user/useUserAuth'

const navLinks = [
    { href: '#home', label: 'Home' },
    { href: '/about', label: 'About', pagePath: true },
    { href: '/services', label: 'Services', pagePath: true },
    { href: '/projects', label: 'Projects', pagePath: true },
    { href: '/blogs', label: 'Blogs', pagePath: true },
    { href: '/publications', label: 'Publications', pagePath: true },
]

const NavItem = ({ href, pagePath, children, isHomePage, closeMenu }) => {
    const className =
        'block py-2 text-sm font-medium text-ink-soft dark:text-ink-dark-soft hover:text-accent dark:hover:text-accent-dark transition-colors'
    if (isHomePage && !pagePath && href.startsWith('#')) {
        return (
            <li>
                <a href={href} onClick={closeMenu} className={className}>
                    {children}
                </a>
            </li>
        )
    }
    return (
        <li>
            <NavLink to={pagePath ? href : '/'} end={!pagePath} onClick={closeMenu} className={({ isActive }) => `${className} ${isActive ? '!text-accent dark:!text-accent-dark underline underline-offset-8' : ''}`}>
                {children}
            </NavLink>
        </li>
    )
}

export default function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false)
    const [scrolled, setScrolled] = useState(false)
    const navRef = useRef(null)
    const menuButtonRef = useRef(null)
    const location = useLocation()
    const { user } = useUserAuth()
    const isHomePage = location.pathname === '/'

    const closeMenu = () => setMenuOpen(false)

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (navRef.current && !navRef.current.contains(event.target)) {
                setMenuOpen(false)
            }
        }
        const onKey = (event) => {
            if (event.key === 'Escape') { setMenuOpen(false); menuButtonRef.current?.focus() }
        }
        if (menuOpen) {
            document.addEventListener('pointerdown', handleClickOutside)
            document.addEventListener('keydown', onKey)
        }
        return () => {
            document.removeEventListener('pointerdown', handleClickOutside)
            document.removeEventListener('keydown', onKey)
        }
    }, [menuOpen])

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 8)
        window.addEventListener('scroll', onScroll)
        return () => window.removeEventListener('scroll', onScroll)
    }, [])

    return (
        <nav aria-label="Main navigation"
            ref={navRef}
            className={`sticky top-0 z-50 border-b transition-colors duration-300 ${scrolled
                    ? 'bg-surface/90 dark:bg-surface-dark/90 backdrop-blur-md border-border dark:border-border-dark'
                    : 'bg-surface dark:bg-surface-dark border-transparent'
                }`}
        >
            <a href="#main-content" className="skip-link" onClick={() => document.getElementById('main-content')?.focus()}>Skip to content</a>
            <div className="container-page flex items-center justify-between py-4">
                <Link to="/" className="text-lg font-extrabold tracking-tight text-ink dark:text-ink-dark">
                    HASSAN<span className="text-accent dark:text-accent-dark">.</span>
                </Link>

                <ul className="hidden xl:flex items-center gap-6 xl:gap-8">
                    {navLinks.map((link) => (
                        <NavItem key={link.href} href={link.href} pagePath={link.pagePath} isHomePage={isHomePage} closeMenu={closeMenu}>
                            {link.label}
                        </NavItem>
                    ))}
                </ul>

                <div className="hidden xl:flex items-center gap-2 xl:gap-3">
                    <ThemeToggle />
                    <Link to={user ? '/dashboard' : '/login'} className="rounded-full px-4 py-2.5 text-xs font-semibold text-ink-soft transition-colors hover:bg-surface-soft hover:text-ink dark:text-ink-dark-soft dark:hover:bg-surface-dark-soft dark:hover:text-ink-dark">
                        <i className="fa-regular fa-user mr-2" />{user ? 'Dashboard' : 'Sign in'}
                    </Link>
                    {isHomePage ? (
                        <a href="#contact" className="btn-primary !px-5 !py-2.5 text-xs">Let's talk</a>
                    ) : (
                        <Link to="/#contact" className="btn-primary !px-5 !py-2.5 text-xs">Let's talk</Link>
                    )}
                </div>

                <div className="flex items-center gap-2 xl:hidden">
                    <ThemeToggle />
                    <button
                        ref={menuButtonRef}
                        type="button"
                        aria-expanded={menuOpen}
                        aria-controls="mobile-navigation"
                        className="grid h-11 w-11 place-items-center rounded-xl border border-border dark:border-border-dark"
                        onClick={() => setMenuOpen((v) => !v)}
                        aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
                    >
                        <div className="flex flex-col gap-1.5 w-6">
                            <span className={`h-0.5 w-full bg-ink dark:bg-ink-dark transition-transform duration-200 ${menuOpen ? 'rotate-45 translate-y-2' : ''}`} />
                            <span className={`h-0.5 w-full bg-ink dark:bg-ink-dark transition-opacity duration-200 ${menuOpen ? 'opacity-0' : ''}`} />
                            <span className={`h-0.5 w-full bg-ink dark:bg-ink-dark transition-transform duration-200 ${menuOpen ? '-rotate-45 -translate-y-2' : ''}`} />
                        </div>
                    </button>
                </div>
            </div>

            {/* Mobile menu */}
            <div id="mobile-navigation" hidden={!menuOpen}
                className={`xl:hidden overflow-y-auto transition-[max-height] duration-300 ease-in-out bg-surface dark:bg-surface-dark border-t border-border dark:border-border-dark ${menuOpen ? 'max-h-[80vh]' : 'max-h-0 border-t-0'
                    }`}
            >
                <div className="container-page py-4 flex flex-col gap-1">
                    <ul className="grid gap-2 sm:grid-cols-2">
                    {navLinks.map((link) => (
                        <NavItem key={link.href} href={link.href} pagePath={link.pagePath} isHomePage={isHomePage} closeMenu={closeMenu}>
                            {link.label}
                        </NavItem>
                    ))}
                    </ul>
                    <div className="pt-3">
                        <Link to={user ? '/dashboard' : '/login'} onClick={closeMenu} className="mb-3 flex items-center justify-center gap-2 rounded-xl border border-border py-3 text-sm font-semibold text-ink dark:border-border-dark dark:text-ink-dark">
                            <i className="fa-regular fa-user" />{user ? 'Open dashboard' : 'Sign in'}
                        </Link>
                        {isHomePage ? (
                            <a href="#contact" onClick={closeMenu} className="btn-primary w-full">Let's talk</a>
                        ) : (
                            <Link to="/#contact" onClick={closeMenu} className="btn-primary w-full">Let's talk</Link>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    )
}
