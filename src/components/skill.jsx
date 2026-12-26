import React, { useState } from "react";
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  FaPython, FaJava, FaHtml5, FaCss3Alt, FaReact, FaGitAlt, FaNodeJs, FaBrain,
  FaCheck, FaArrowRight, FaHandPointer,
} from "react-icons/fa";
import {
  SiC, SiCplusplus, SiJavascript, SiMysql, SiMongodb,
  SiTensorflow, SiPytorch, SiOpencv, SiFlask,
  SiArduino, SiPostman, SiTailwindcss,
} from "react-icons/si";
import "../style/skill.css";

/* ------------------------------------------------------------------ data */

const CATS = {
  core:    { label: "Core Stack (Daily Use)",      short: "Core",     color: "#38bdf8" },
  ai:      { label: "AI, ML & Computer Vision",    short: "AI & CV",  color: "#f472b6" },
  backend: { label: "Backend & Cloud Databases",   short: "Backend",  color: "#34d399" },
  hw:      { label: "Hardware, IoT & DevOps",      short: "Hardware", color: "#fbbf24" },
};

const SKILLS = [
  { name: "Python",      cat: "core",    icon: <FaPython color="#3b82f6" />,      proof: "Daily Digest & Forest Fire AI" },
  { name: "C",           cat: "core",    icon: <SiC color="#7c8aa0" />,           proof: "DSA & Smart Glasses embedded code" },
  { name: "C++",         cat: "core",    icon: <SiCplusplus color="#0284c7" />,   proof: "DSA & Smart Glasses embedded code" },
  { name: "Java",        cat: "core",    icon: <FaJava color="#ea580c" />,        proof: "NPTEL coursework: Java Programming" },
  { name: "JavaScript",  cat: "core",    icon: <SiJavascript color="#eab308" />,  proof: "Portfolio & DumpSentry dashboard" },
  { name: "React",       cat: "core",    icon: <FaReact color="#38bdf8" />,       proof: "Portfolio (React 19) & DumpSentry dashboard" },
  { name: "HTML5",       cat: "core",    icon: <FaHtml5 color="#f97316" />,       proof: "Responsive Web Apps" },
  { name: "CSS3",        cat: "core",    icon: <FaCss3Alt color="#2563eb" />,     proof: "Responsive Web Apps" },
  { name: "Tailwind",    cat: "core",    icon: <SiTailwindcss color="#06b6d4" />, proof: "DumpSentry dashboard & responsive layouts" },
  { name: "Git",         cat: "core",    icon: <FaGitAlt color="#f43f5e" />,      proof: "Active shipping at @devv-koushik" },
  { name: "Node.js",     cat: "backend", icon: <FaNodeJs color="#22c55e" />,      proof: "DumpSentry backend API" },
  { name: "Flask",       cat: "backend", icon: <SiFlask color="#8b95a7" />,       proof: "Forest Fire inference API & DumpSentry AI service" },
  { name: "MongoDB",     cat: "backend", icon: <SiMongodb color="#16a34a" />,     proof: "DumpSentry detections & alerts, blog reviews" },
  { name: "MySQL",       cat: "backend", icon: <SiMysql color="#0284c7" />,       proof: "Structured schemas & queries" },
  { name: "Postman",     cat: "backend", icon: <SiPostman color="#f97316" />,     proof: "Endpoint testing & verification" },
  { name: "YOLO / CNN",  cat: "ai",      icon: <FaBrain color="#ec4899" />,       proof: "Forest Fire Alert AI & DumpSentry (YOLOv11)" },
  { name: "OpenCV",      cat: "ai",      icon: <SiOpencv color="#8b5cf6" />,      proof: "Image & video stream processing" },
  { name: "TensorFlow",  cat: "ai",      icon: <SiTensorflow color="#f97316" />,  proof: "Model training and inference" },
  { name: "PyTorch",     cat: "ai",      icon: <SiPytorch color="#ef4444" />,     proof: "YOLOv11 training for DumpSentry" },
  { name: "Arduino",     cat: "hw",      icon: <SiArduino color="#06b6d4" />,     proof: "Smart Assistive Glasses Prototype" },
];
const BY_NAME = Object.fromEntries(SKILLS.map((s) => [s.name, s]));

// Outer ring is listed first so the inner ring sits on top in the DOM.
const RINGS = [
  { id: "outer", size: 90, dur: 90, dir: 1,  offset: 0.1,
    names: ["Python", "C", "C++", "Java", "JavaScript", "React", "HTML5", "CSS3", "Tailwind", "Git"] },
  { id: "mid",   size: 64, dur: 64, dir: -1, offset: 0.6,
    names: ["Node.js", "Flask", "MongoDB", "MySQL", "Postman"] },
  { id: "inner", size: 38, dur: 44, dir: 1,  offset: 0.3,
    names: ["YOLO / CNN", "OpenCV", "TensorFlow", "PyTorch", "Arduino"] },
];

const FILTERS = [
  { id: "all", label: "All" },
  { id: "core", label: CATS.core.short },
  { id: "ai", label: CATS.ai.short },
  { id: "backend", label: CATS.backend.short },
  { id: "hw", label: CATS.hw.short },
];

const INDEX = [
  {
    id: "core",
    description: "Languages and core frontend technologies used daily for architecture and development.",
    items: [
      { name: "Python", proof: "Daily Digest & Forest Fire AI" },
      { name: "JavaScript (ES6+) & React 19", proof: "Portfolio & DumpSentry dashboard" },
      { name: "C & C++", proof: "DSA & Smart Glasses Embedded" },
      { name: "Git & Version Control", proof: "Active shipping at @devv-koushik" },
      { name: "HTML5 & Modern CSS / Tailwind", proof: "Responsive Web Apps" },
    ],
  },
  {
    id: "ai",
    description: "Neural network architectures, computer vision pipelines, and optimization algorithms.",
    items: [
      { name: "YOLOv8 / YOLOv11 & MobileNet-SSD", proof: "Forest Fire Alert AI & DumpSentry" },
      { name: "OpenCV Computer Vision", proof: "Image & video stream processing" },
      { name: "Deep Learning (CNNs)", proof: "Object classification & detection" },
      { name: "TensorFlow & PyTorch", proof: "Model training and inference" },
      { name: "Constraint Solvers / Heuristics", proof: "SIH 2026 UniScheduler AI" },
    ],
  },
  {
    id: "backend",
    description: "API servers, asynchronous queues, and persistent data layers.",
    items: [
      { name: "Node.js & Express", proof: "DumpSentry backend API" },
      { name: "Flask, FastAPI & Python REST APIs", proof: "Forest Fire API & DumpSentry AI service" },
      { name: "MongoDB & Mongoose", proof: "DumpSentry detections & alerts, blog reviews" },
      { name: "MySQL & Relational DBs", proof: "Structured schemas & queries" },
      { name: "Postman & API Design", proof: "Endpoint testing & verification" },
    ],
  },
  {
    id: "hw",
    description: "Embedded microcontrollers, hardware sensors, deployment pipelines, and developer tooling.",
    items: [
      { name: "Drone + GPS Systems", proof: "DumpSentry aerial surveillance (in development)" },
      { name: "Arduino & Ultrasonic Sensors", proof: "Smart Assistive Glasses Prototype" },
      { name: "Linux / Bash Shell", proof: "Environment scripts & automation" },
      { name: "Vercel & Render Cloud", proof: "Production CI/CD deployments" },
      { name: "VS Code & Debugging Tooling", proof: "Daily development environment" },
    ],
  },
];

/* --------------------------------------------------------------- helpers */

const Reveal = ({ children, delay = 0, className = "", as = "div", ...rest }) => {
  const reduce = useReducedMotion();
  const Tag = motion[as];
  return (
    <Tag
      {...rest}
      className={className}
      initial={reduce ? false : { opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </Tag>
  );
};

/* ------------------------------------------------------------- component */

export default function Skills() {
  const reduce = useReducedMotion();
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState("Python");

  const active = BY_NAME[selected];
  const activeCat = CATS[active.cat];
  const related = SKILLS.filter((s) => s.cat === active.cat && s.name !== active.name);

  const pickFilter = (id) => {
    setFilter(id);
    if (id !== "all" && BY_NAME[selected].cat !== id) {
      const first = SKILLS.find((s) => s.cat === id);
      if (first) setSelected(first.name);
    }
  };

  return (
    <section className="sk" id="skills">
      <Helmet>
        <title>Skills - Koushik Bhowmick | Tech Stack</title>
        <meta name="description" content="Explore Koushik Bhowmick's technical skills, including React, Python, C++, Deep Learning, and more." />
      </Helmet>

      {/* ================= HEADER ================= */}
      <header className="sk-hero">
        <Reveal as="h1" delay={0.05} className="sk-title">
          Skills that <em>ship.</em>
        </Reveal>
        <Reveal as="p" delay={0.1} className="sk-sub">
          Harmonized competencies across Artificial Intelligence, Computer Vision, Full-Stack Web
          Development, and Embedded IoT. Every skill below is tied to something I actually built.
        </Reveal>
        <Reveal delay={0.15} as="dl" className="sk-facts">
          <div><dt>Technologies</dt><dd>{SKILLS.length}</dd></div>
          <div><dt>Domains</dt><dd>{Object.keys(CATS).length}</dd></div>
          <div><dt>Shipped projects</dt><dd>6+</dd></div>
        </Reveal>
      </header>

      {/* ================= ORBIT LAB ================= */}
      <div className="sk-lab">
        <div className="sk-lab-main">
          <div className="sk-filters" role="group" aria-label="Filter skills by domain">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                className={`sk-chip ${filter === f.id ? "is-active" : ""}`}
                aria-pressed={filter === f.id}
                onClick={() => pickFilter(f.id)}
              >
                {f.id !== "all" && <i style={{ background: CATS[f.id].color }} aria-hidden="true" />}
                {f.label}
              </button>
            ))}
          </div>

          <Reveal className="sk-orbit" aria-label="Interactive skill orbit">
            <div className="sk-glow" aria-hidden="true" />

            {RINGS.map((ring) => (
              <div
                key={ring.id}
                className="sk-ring"
                style={{
                  "--size": `${ring.size}%`,
                  "--dur": `${ring.dur}s`,
                  "--dir": ring.dir > 0 ? "normal" : "reverse",
                  "--dir-in": ring.dir > 0 ? "reverse" : "normal",
                }}
              >
                {ring.names.map((name, i) => {
                  const s = BY_NAME[name];
                  const a = (i / ring.names.length) * Math.PI * 2 + ring.offset;
                  const dim = filter !== "all" && s.cat !== filter;
                  const isActive = selected === name;
                  return (
                    <button
                      key={name}
                      type="button"
                      className={`sk-orb ${dim ? "is-dim" : ""} ${isActive ? "is-active" : ""}`}
                      style={{
                        left: `${50 + 50 * Math.cos(a)}%`,
                        top: `${50 + 50 * Math.sin(a)}%`,
                        "--c": CATS[s.cat].color,
                      }}
                      aria-label={`${name}, ${CATS[s.cat].short}`}
                      aria-pressed={isActive}
                      onClick={() => setSelected(name)}
                    >
                      <span className="sk-orb-in">
                        <span className="sk-orb-ico">{s.icon}</span>
                        <span className="sk-orb-tip">{name}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            ))}

            <div className="sk-core" aria-hidden="true">
              <span className="sk-core-halo" />
              <b>KB</b>
              <small>Full-Stack · AI</small>
            </div>
          </Reveal>

          <p className="sk-hint">
            <FaHandPointer aria-hidden="true" /> Hover to pause the orbit, click any orb for details.
          </p>
        </div>

        {/* ---- Detail panel ---- */}
        <aside className="sk-panel" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={selected}
              className="sk-panel-body"
              style={{ "--c": activeCat.color }}
              initial={reduce ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
            >
              <div className="sk-panel-top">
                <span className="sk-panel-ico">{active.icon}</span>
                <span className="sk-panel-cat"><i aria-hidden="true" /> {activeCat.short}</span>
              </div>
              <h2>{active.name}</h2>

              <div className="sk-panel-block">
                <span className="sk-panel-label">Applied in</span>
                <p>{active.proof}</p>
              </div>

              <div className="sk-panel-block">
                <span className="sk-panel-label">Domain</span>
                <p>{activeCat.label}</p>
              </div>

              {related.length > 0 && (
                <div className="sk-panel-block">
                  <span className="sk-panel-label">Also in this domain</span>
                  <ul className="sk-related">
                    {related.map((r) => (
                      <li key={r.name}>
                        <button type="button" onClick={() => setSelected(r.name)}>
                          <span aria-hidden="true">{r.icon}</span>{r.name}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </aside>
      </div>

      {/* ================= DOMAIN INDEX ================= */}
      <section className="sk-index" aria-label="Skills by domain">
        <Reveal className="sk-index-head">
          <span className="sk-eyebrow">Breakdown</span>
          <h2>Stack by domain</h2>
          <p>The same skills, grouped by what they are used for, with the project that proves each one.</p>
        </Reveal>

        {INDEX.map((group, i) => {
          const cat = CATS[group.id];
          return (
            <Reveal as="article" key={group.id} className="sk-row" style={{ "--c": cat.color }}>
              <div className="sk-row-head">
                <span className="sk-row-n" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <h3>{cat.label}</h3>
                <p>{group.description}</p>
              </div>
              <ul className="sk-row-list">
                {group.items.map((item) => (
                  <li key={item.name}>
                    <span className="sk-row-name"><FaCheck aria-hidden="true" /> {item.name}</span>
                    <span className="sk-row-proof">{item.proof}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          );
        })}
      </section>

      {/* ================= CTA ================= */}
      <Reveal className="sk-cta">
        <div>
          <h2>Want to see these in action?</h2>
          <p>Browse the projects, or tell me what you are building and I will help.</p>
        </div>
        <div className="sk-cta-btns">
          <Link to="/about" className="sk-btn sk-btn-ghost">View projects</Link>
          <Link to="/#contact" className="sk-btn sk-btn-solid">
            Get in touch <FaArrowRight aria-hidden="true" />
          </Link>
        </div>
      </Reveal>
    </section>
  );
}
