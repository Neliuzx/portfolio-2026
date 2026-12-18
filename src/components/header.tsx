import { useEffect, useState } from 'react'
import './header.css'

type Category = {
    id: string,
    label: string
}

const categories: Category[] = [
    {
        id: 'projects',
        label: 'Projects'
    },
    {
        id: 'skills',
        label: 'Skills'
    },
    {
        id: 'chatbot',
        label: 'Chatbot'
    },
    {
        id: 'stats',
        label: 'Stats'
    },
    {
        id: 'contact',
        label: 'Contact'
    }

]

function Header() {
    const [scrolled, setScrolled] = useState(false)

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 0)
        onScroll()
        window.addEventListener('scroll', onScroll, { passive: true })
        return () => window.removeEventListener('scroll', onScroll)
    }, [])

    return (
        <header className={scrolled ? 'header header-scrolled' : 'header'}>
            <a href="#" className="header-brand">neliuzx.com</a>
            <nav>
                <ul>{categories.map((c) => (
                    <li key={c.id}><a className="underline-hover" href={`#${c.id}`}>{c.label}</a></li>
                ))}
                </ul>
            </nav>
        </header>
    )
}

export default Header