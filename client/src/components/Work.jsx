import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const projects = [
  {
    id: 1,
    title: 'Nebula Dashboard',
    desc: 'A next-generation analytics dashboard with real-time 3D data visualization, designed for enterprise SaaS platforms.',
    tags: ['React', 'Three.js', 'D3.js', 'Node.js'],
    color: '#6c63ff',
  },
  {
    id: 2,
    title: 'Aurora E-Commerce',
    desc: 'Immersive shopping experience with WebGL product viewers, smooth animations, and a headless CMS backend.',
    tags: ['Next.js', 'WebGL', 'Stripe', 'Sanity'],
    color: '#00d4ff',
  },
  {
    id: 3,
    title: 'Pulse Social Platform',
    desc: 'A modern social platform featuring real-time messaging, AI-powered recommendations, and interactive content feeds.',
    tags: ['React', 'Socket.io', 'MongoDB', 'TensorFlow'],
    color: '#ff6b9d',
  },
  {
    id: 4,
    title: 'Vertex Creative Agency',
    desc: 'Award-winning agency website with scroll-driven storytelling, custom transitions, and a fully interactive portfolio.',
    tags: ['GSAP', 'Three.js', 'Framer Motion', 'Figma'],
    color: '#ffd93d',
  },
];

function ProjectCard({ project, index }) {
  const cardRef = useRef(null);
  const imgRef = useRef(null);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add('visible');
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Generate project placeholder visual with canvas
  useEffect(() => {
    const container = imgRef.current;
    if (!container) return;

    const canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 500;
    const ctx = canvas.getContext('2d');

    // Gradient background
    const grad = ctx.createLinearGradient(0, 0, 800, 500);
    grad.addColorStop(0, project.color + '33');
    grad.addColorStop(1, '#0a0a0a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 800, 500);

    // Grid pattern
    ctx.strokeStyle = project.color + '15';
    ctx.lineWidth = 1;
    for (let x = 0; x < 800; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 500);
      ctx.stroke();
    }
    for (let y = 0; y < 500; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(800, y);
      ctx.stroke();
    }

    // Floating circles
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(
        100 + Math.random() * 600,
        50 + Math.random() * 400,
        20 + Math.random() * 40,
        0,
        Math.PI * 2
      );
      ctx.fillStyle = project.color + '20';
      ctx.fill();
    }

    // Project number
    ctx.font = 'bold 120px Outfit, sans-serif';
    ctx.fillStyle = project.color + '18';
    ctx.textAlign = 'center';
    ctx.fillText(`0${project.id}`, 400, 300);

    const img = new Image();
    img.src = canvas.toDataURL();
    img.alt = project.title;
    img.style.width = '100%';
    img.style.height = '100%';
    img.style.objectFit = 'cover';
    container.appendChild(img);

    return () => {
      if (container.contains(img)) container.removeChild(img);
    };
  }, [project]);

  return (
    <div className="project-card" ref={cardRef}>
      <div className="project-image-container" ref={imgRef} />
      <div className="project-info">
        <div className="project-number">Project 0{index + 1}</div>
        <h3 className="project-title">{project.title}</h3>
        <p className="project-desc">{project.desc}</p>
        <div className="project-tags">
          {project.tags.map((tag, i) => (
            <span key={i} className="project-tag">{tag}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Work() {
  const bgCanvasRef = useRef(null);

  // Abstract morphing geometry background
  useEffect(() => {
    if (!bgCanvasRef.current) return;
    const container = bgCanvasRef.current;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, container.clientWidth / container.clientHeight, 0.1, 100);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    container.appendChild(renderer.domElement);

    camera.position.z = 6;

    const geo = new THREE.IcosahedronGeometry(2.5, 3);
    const mat = new THREE.MeshBasicMaterial({
      color: 0x6c63ff,
      wireframe: true,
      transparent: true,
      opacity: 0.06,
    });
    const mesh = new THREE.Mesh(geo, mat);
    scene.add(mesh);

    // Store original positions for morphing
    const original = geo.attributes.position.array.slice();

    let frame;
    const clock = new THREE.Clock();
    const animate = () => {
      frame = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      const positions = geo.attributes.position.array;
      for (let i = 0; i < positions.length; i += 3) {
        const ox = original[i], oy = original[i + 1], oz = original[i + 2];
        const distort = Math.sin(ox * 2 + t * 0.5) * 0.15 + Math.cos(oy * 2 + t * 0.3) * 0.15;
        positions[i] = ox + ox * distort * 0.1;
        positions[i + 1] = oy + oy * distort * 0.1;
        positions[i + 2] = oz + oz * distort * 0.1;
      }
      geo.attributes.position.needsUpdate = true;

      mesh.rotation.x = t * 0.05;
      mesh.rotation.y = t * 0.08;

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
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(frame);
      renderer.dispose();
      geo.dispose();
      mat.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <section className="work" id="work">
      <div className="work-canvas-bg" ref={bgCanvasRef} />
      <div className="work-header">
        <div className="section-label" style={{ justifyContent: 'center' }}>Selected Work</div>
        <h2>Projects</h2>
      </div>
      <div className="projects-grid">
        {projects.map((project, i) => (
          <ProjectCard key={project.id} project={project} index={i} />
        ))}
      </div>
    </section>
  );
}
