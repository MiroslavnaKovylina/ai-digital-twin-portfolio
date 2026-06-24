import Image from "next/image";
import DigitalTwinChat from "./DigitalTwinChat";
import { profile } from "./data/profile";

export default function Home() {
  return (
    <main>
      <section className="hero" id="top">
        <div className="backgroundGrid" />
        <nav className="nav" aria-label="Main navigation">
          <a className="brand" href="#top" aria-label="Miroslavna Kovylina home">
            MK
          </a>
          <div className="navLinks">
            <a href="#about">About</a>
            <a href="#work">Work</a>
            <a href="#digital-twin">AI Twin</a>
            <a href="#journey">Journey</a>
            <a href="#portfolio">Portfolio</a>
          </div>
        </nav>

        <div className="heroGrid">
          <div className="heroCopy">
            <p className="eyebrow">{profile.positioning}</p>
            <h1>{profile.heroHeadline}</h1>
            <p className="heroText">{profile.heroText}</p>
            <div className="heroPillars" aria-label="Core positioning">
              {profile.heroPillars.map((pillar) => (
                <span key={pillar}>{pillar}</span>
              ))}
            </div>
            <div className="heroHighlights" aria-label="AI leadership highlights">
              {profile.heroHighlights.map((highlight) => (
                <div key={highlight.title}>
                  <strong>{highlight.title}</strong>
                  <span>{highlight.description}</span>
                </div>
              ))}
            </div>
            <div className="heroActions">
              <a className="button primary" href={`mailto:${profile.email}`}>
                Contact
              </a>
              <a
                className="button secondary"
                href={profile.linkedIn}
                target="_blank"
                rel="noreferrer"
              >
                LinkedIn
              </a>
            </div>
          </div>

          <aside className="leaderCard portraitCard" aria-label="Professional profile summary">
            <div className="cardHeader">
              <span className="statusDot" />
              <span>{profile.cardHeader}</span>
            </div>
            <div className="portraitWrap">
              <Image
                src={profile.portrait.src}
                alt={profile.portrait.alt}
                className="portraitImage"
                priority
                width={900}
                height={900}
              />
            </div>
            <h2>{profile.name}</h2>
            <p>{profile.profileSummary}</p>
            <div className="signalList">
              {profile.prioritySkills.map((skill) => (
                <span className="prioritySkill" key={skill}>
                  {skill}
                </span>
              ))}
              {profile.cardSkills.map((skill) => (
                <span key={skill}>{skill}</span>
              ))}
            </div>
          </aside>
        </div>

        <div className="metricsGrid" aria-label="Professional highlights">
          {profile.metrics.map((metric) => (
            <div className="metricCard" key={metric.value}>
              <strong>{metric.value}</strong>
              <span>{metric.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="section about" id="about">
        <div className="sectionLabel">About</div>
        <div className="aboutGrid">
          <h2>{profile.biography.title}</h2>
          <div className="aboutCopy">
            {profile.biography.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>
      </section>

      <section className="section work" id="work">
        <div className="sectionIntro">
          <div className="sectionLabel">Selected Work</div>
          <h2>High-trust AI systems designed for clarity, reproducibility and impact.</h2>
        </div>
        <div className="workGrid">
          {profile.featuredWork.map((item, index) => (
            <article className="workCard" key={item.title}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section capabilities">
        <div>
          <div className="sectionLabel">Capabilities</div>
          <h2>Modern AI expertise, grounded in scientific execution and operational judgment.</h2>
        </div>
        <div className="capabilityCloud">
          {profile.capabilities.map((capability) => (
            <span key={capability}>{capability}</span>
          ))}
        </div>
      </section>

      <DigitalTwinChat />

      <section className="section journey" id="journey">
        <div className="sectionIntro">
          <div className="sectionLabel">Career Journey</div>
          <h2>{profile.careerJourney.title}</h2>
          <p>{profile.careerJourney.intro}</p>
        </div>

        <div className="timeline">
          {profile.experience.map((item) => (
            <article className="timelineItem" key={`${item.period}-${item.role}`}>
              <div className="time">{item.period}</div>
              <div className="timelineCard">
                <p>{item.focus}</p>
                <h3>{item.role}</h3>
                <span>{item.company}</span>
                <p>{item.details}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section credentials">
        <div>
          <div className="sectionLabel">Credentials</div>
          <h2>{profile.credentials.title}</h2>
          <p>{profile.credentials.intro}</p>
        </div>
        <ul className="educationList">
          {profile.education.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section className="section portfolio" id="portfolio">
        <div className="portfolioPanel">
          <p className="eyebrow">{profile.portfolio.eyebrow}</p>
          <h2>{profile.portfolio.title}</h2>
          <p>{profile.portfolio.intro}</p>
          <a className="button primary" href={`mailto:${profile.email}`}>
            Discuss Projects
          </a>
        </div>
      </section>

      <footer className="footer">
        <span>{profile.name}</span>
        <div>
          <a href={`mailto:${profile.email}`}>Email</a>
          <a
            href={profile.linkedIn}
            target="_blank"
            rel="noreferrer"
          >
            LinkedIn
          </a>
        </div>
      </footer>
    </main>
  );
}
