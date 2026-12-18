import { useState } from 'react'
import StatsDialog from './stats'
import useStats from '../hooks/useStats'
import { getTotalFollowers, numberFormat } from '../data/stats'
import './hero.css'

function Hero() {
  const [statsOpen, setStatsOpen] = useState(false)
  const { stats } = useStats()
  const totalFollowers = getTotalFollowers(stats)

  return (
    <section className="hero">
      <div className="hero-avatar"><img src="https://github.com/neliuzx.png" alt="Profile picture from github" /></div>

      <h1>Hey, I’m Julien.</h1>

      <div className="hero-content">
        <p className="hero-text">
          I’m a creative developer based in France, interested in building thoughtful digital
          experiences, experimenting with the web and learning by making.
        </p>

        <div className="hero-aside">
          <p className="hero-label">Currently exploring</p>
          <p>Typescript / Three.js / Creative coding</p>

          <button type="button" className="hero-followers" onClick={() => setStatsOpen(true)}>
            <strong>+{numberFormat.format(totalFollowers)}</strong> followers
          </button>
        </div>
      </div>

      <StatsDialog stats={stats} open={statsOpen} onClose={() => setStatsOpen(false)} />
    </section>
  )
}

export default Hero
