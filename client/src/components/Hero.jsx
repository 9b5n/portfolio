import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';

export default function Hero() {
  const canvasRef = useRef(null);
  const nameRef = useRef(null);
  const subtitleRef = useRef(null);
  const taglineRef = useRef(null);
  const ctaRef = useRef(null);
  const scrollRef = useRef(null);

  // Three.js particles + 3D text
  useEffect(() => {
    if (!canvasRef.current) return;
    const container = canvasRef.current;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, container.clientWidth / container.clientHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    camera.position.z = 5;

    // Particle system
    const particleCount = 6000;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 20;
      const c = Math.random();
      colors[i * 3] = 0.4 + c * 0.3;     // r
      colors[i * 3 + 1] = 0.38 + c * 0.2; // g
      colors[i * 3 + 2] = 1.0;             // b
      sizes[i] = Math.random() * 2 + 0.5;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    particleGeo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    const particleMat = new THREE.PointsMaterial({
      size: 0.02,
      vertexColors: true,
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Glowing center orb
    const orbGeo = new THREE.IcosahedronGeometry(1.2, 2);
    const orbMat = new THREE.MeshBasicMaterial({
      color: 0x6c63ff,
      wireframe: true,
      transparent: true,
      opacity: 0.15,
    });
    const orb = new THREE.Mesh(orbGeo, orbMat);
    scene.add(orb);

    // Inner orb
    const innerOrbGeo = new THREE.IcosahedronGeometry(0.8, 1);
    const innerOrbMat = new THREE.MeshBasicMaterial({
      color: 0x00d4ff,
      wireframe: true,
      transparent: true,
      opacity: 0.1,
    });
    const innerOrb = new THREE.Mesh(innerOrbGeo, innerOrbMat);
    scene.add(innerOrb);

    // Mouse parallax
    let mouseX = 0, mouseY = 0;
    const handleMouseMove = (e) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('mousemove', handleMouseMove);

    let frame;
    const clock = new THREE.Clock();
    const animate = () => {
      frame = requestAnimationFrame(animate);
      const time = clock.getElapsedTime();

      particles.rotation.y = time * 0.03;
      particles.rotation.x = time * 0.01;

      // Mouse parallax
      particles.position.x += (mouseX * 0.3 - particles.position.x) * 0.05;
      particles.position.y += (-mouseY * 0.3 - particles.position.y) * 0.05;

      orb.rotation.x = time * 0.2;
      orb.rotation.y = time * 0.15;
      orb.position.x += (mouseX * 0.1 - orb.position.x) * 0.05;
      orb.position.y += (-mouseY * 0.1 - orb.position.y) * 0.05;

      innerOrb.rotation.x = -time * 0.25;
      innerOrb.rotation.y = -time * 0.2;

      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(frame);
      renderer.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      orbGeo.dispose();
      orbMat.dispose();
      innerOrbGeo.dispose();
      innerOrbMat.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // GSAP text animations
  useEffect(() => {
    const tl = gsap.timeline({ delay: 2.5 });

    // Subtitle
    tl.from(subtitleRef.current, {
      opacity: 0,
      y: 30,
      duration: 0.8,
      ease: 'power3.out',
    });

    // Name letter-by-letter
    const letters = nameRef.current?.querySelectorAll('.letter');
    if (letters) {
      tl.to(letters, {
        opacity: 1,
        y: 0,
        rotateX: 0,
        stagger: 0.04,
        duration: 0.8,
        ease: 'power3.out',
      }, '-=0.3');
    }

    // Tagline
    tl.from(taglineRef.current, {
      opacity: 0,
      y: 30,
      duration: 0.8,
      ease: 'power3.out',
    }, '-=0.4');

    // CTA
    tl.from(ctaRef.current, {
      opacity: 0,
      y: 30,
      duration: 0.8,
      ease: 'power3.out',
    }, '-=0.4');

    // Scroll indicator
    tl.from(scrollRef.current, {
      opacity: 0,
      duration: 1,
      ease: 'power2.out',
    }, '-=0.2');

    return () => tl.kill();
  }, []);

  // Magnetic CTA button
  useEffect(() => {
    const btn = ctaRef.current;
    if (!btn) return;

    const handleMouseMove = (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      gsap.to(btn, {
        x: x * 0.3,
        y: y * 0.3,
        duration: 0.4,
        ease: 'power2.out',
      });
    };

    const handleMouseLeave = () => {
      gsap.to(btn, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.4)' });
    };

    btn.addEventListener('mousemove', handleMouseMove);
    btn.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      btn.removeEventListener('mousemove', handleMouseMove);
      btn.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  const name = 'Ahtisham';
  const letters = name.split('').map((char, i) => (
    <span key={i} className="letter">{char}</span>
  ));

  return (
    <section className="hero" id="hero">
      {/* Video background */}
      <video
        className="hero-video"
        autoPlay
        muted
        loop
        playsInline
        poster=""
      >
        {/* User can add their own video file */}
      </video>
      <div className="hero-overlay" />

      {/* Three.js canvas */}
      <div className="hero-canvas" ref={canvasRef} />

      {/* Content */}
      <div className="hero-content">
        <p className="hero-subtitle" ref={subtitleRef}>Creative Developer & Designer</p>
        <h1 className="hero-name" ref={nameRef}>
          {letters}
        </h1>
        <p className="hero-tagline" ref={taglineRef}>
          Crafting immersive digital experiences through code, design, and creativity.
        </p>
        <a href="#work" className="hero-cta" ref={ctaRef}>
          <span>View My Work</span>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </a>
      </div>

      {/* Scroll indicator */}
      <div className="hero-scroll-indicator" ref={scrollRef}>
        <span>Scroll</span>
        <div className="scroll-line" />
      </div>
    </section>
  );
}
