import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function AnimatedCounter({ end, suffix = '', label }) {
  const numRef = useRef(null);

  useEffect(() => {
    const el = numRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          const obj = { val: 0 };
          gsap.to(obj, {
            val: end,
            duration: 2.5,
            ease: 'power2.out',
            onUpdate: () => {
              el.textContent = Math.round(obj.val) + suffix;
            },
          });
          observer.disconnect();
        }
      },
      { threshold: 0.5 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [end, suffix]);

  return (
    <div className="stat-item">
      <div className="stat-number" ref={numRef}>0{suffix}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

export default function About() {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const canvasRef = useRef(null);

  // Horizontal scroll with GSAP ScrollTrigger
  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    const totalWidth = track.scrollWidth - window.innerWidth;

    const st = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: () => `+=${totalWidth}`,
      pin: true,
      scrub: 1,
      anticipatePin: 1,
      animation: gsap.to(track, { x: -totalWidth, ease: 'none' }),
    });

    return () => st.kill();
  }, []);

  // 3D rotating skill orbs
  useEffect(() => {
    if (!canvasRef.current) return;
    const container = canvasRef.current;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(400, 400);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    camera.position.z = 5;

    // Create orbiting skill spheres
    const group = new THREE.Group();
    const skills = [
      { color: 0x6c63ff, pos: [2, 0, 0] },
      { color: 0x00d4ff, pos: [-1.5, 1.5, 0.5] },
      { color: 0xff6b9d, pos: [0, -2, 1] },
      { color: 0xffd93d, pos: [-2, -0.5, -0.5] },
      { color: 0x4ecdc4, pos: [1, 1.8, -1] },
      { color: 0xff6347, pos: [1.5, -1.5, 0.8] },
    ];

    skills.forEach(({ color, pos }) => {
      const geo = new THREE.SphereGeometry(0.3, 16, 16);
      const mat = new THREE.MeshBasicMaterial({
        color,
        wireframe: true,
        transparent: true,
        opacity: 0.6,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(...pos);
      group.add(mesh);

      // Glow ring
      const ringGeo = new THREE.RingGeometry(0.35, 0.4, 32);
      const ringMat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.2,
        side: THREE.DoubleSide,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.set(...pos);
      ring.rotation.x = Math.random() * Math.PI;
      group.add(ring);
    });

    scene.add(group);

    // Connecting lines
    const lineMat = new THREE.LineBasicMaterial({
      color: 0x6c63ff,
      transparent: true,
      opacity: 0.1,
    });

    for (let i = 0; i < skills.length; i++) {
      for (let j = i + 1; j < skills.length; j++) {
        const lineGeo = new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(...skills[i].pos),
          new THREE.Vector3(...skills[j].pos),
        ]);
        const line = new THREE.Line(lineGeo, lineMat);
        group.add(line);
      }
    }

    let frame;
    const clock = new THREE.Clock();
    const animate = () => {
      frame = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      group.rotation.y = t * 0.15;
      group.rotation.x = Math.sin(t * 0.1) * 0.2;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frame);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <section className="about" id="about" ref={sectionRef}>
      <div className="about-horizontal-wrapper">
        <div className="about-horizontal-track" ref={trackRef}>
          {/* Panel 1: About Me */}
          <div className="about-panel">
            <div className="about-panel-text">
              <div className="section-label">About Me</div>
              <h2>Building the future,<br />one pixel at a time</h2>
              <p>
                I'm a creative developer passionate about blending design and technology.
                With expertise in modern web technologies, 3D experiences, and interactive
                design, I create digital products that push the boundaries of what's possible
                on the web.
              </p>
              <div className="about-stats">
                <AnimatedCounter end={5} suffix="+" label="Years Experience" />
                <AnimatedCounter end={50} suffix="+" label="Projects Done" />
                <AnimatedCounter end={30} suffix="+" label="Happy Clients" />
              </div>
            </div>
            <div className="about-panel-visual">
              <div className="about-canvas" ref={canvasRef} />
            </div>
          </div>

          {/* Panel 2: Philosophy */}
          <div className="about-panel">
            <div className="about-panel-text">
              <div className="section-label">Philosophy</div>
              <h2>Design is not just<br />what it looks like</h2>
              <p>
                Every project is crafted with meticulous attention to detail. I believe
                great digital experiences come from the perfect harmony of aesthetics,
                performance, and usability. My approach combines cutting-edge technology
                with timeless design principles.
              </p>
            </div>
            <div className="about-panel-visual" style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
              maxWidth: '400px',
            }}>
              {['React & Next.js', 'Three.js & WebGL', 'Node.js & Express', 'UI/UX Design'].map((skill, i) => (
                <div key={i} className="skill-item" style={{ transitionDelay: `${i * 0.1}s` }}>
                  <div className="skill-icon">
                    {['⚛️', '🎮', '🚀', '🎨'][i]}
                  </div>
                  <span className="skill-name">{skill}</span>
                  <div className="skill-bar-bg">
                    <div className="skill-bar" style={{ width: `${[95, 88, 92, 90][i]}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Panel 3: Approach */}
          <div className="about-panel">
            <div className="about-panel-text">
              <div className="section-label">Approach</div>
              <h2>From concept<br />to creation</h2>
              <p>
                My workflow starts with deep research and understanding of your goals.
                Through iterative design, rapid prototyping, and clean code architecture,
                I deliver products that exceed expectations. Every detail matters — from 
                micro-interactions to overall user experience.
              </p>
              <div className="about-stats">
                <AnimatedCounter end={99} suffix="%" label="Client Satisfaction" />
                <AnimatedCounter end={24} suffix="/7" label="Availability" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
