import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import noiseVertexShader from '../shaders/noiseVertex.glsl?raw';
import noiseFragmentShader from '../shaders/noiseFragment.glsl?raw';

gsap.registerPlugin(ScrollTrigger);

export default function Contact() {
  const sectionRef = useRef(null);
  const bgRef = useRef(null);
  const formRef = useRef(null);
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState({ text: '', type: '' });
  const [sending, setSending] = useState(false);

  // Noise background shader
  useEffect(() => {
    if (!bgRef.current) return;
    const container = bgRef.current;
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const renderer = new THREE.WebGLRenderer({ antialias: false });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    container.appendChild(renderer.domElement);

    const uniforms = { uTime: { value: 0 } };
    const geo = new THREE.PlaneGeometry(2, 2);
    const mat = new THREE.ShaderMaterial({
      vertexShader: noiseVertexShader,
      fragmentShader: noiseFragmentShader,
      uniforms,
    });
    const mesh = new THREE.Mesh(geo, mat);
    scene.add(mesh);

    let frame;
    const clock = new THREE.Clock();
    const animate = () => {
      frame = requestAnimationFrame(animate);
      uniforms.uTime.value = clock.getElapsedTime();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      renderer.setSize(container.clientWidth, container.clientHeight);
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

  // GSAP stagger entrance for form fields
  useEffect(() => {
    if (!formRef.current) return;
    const fields = formRef.current.querySelectorAll('.form-group, .submit-btn');

    const st = ScrollTrigger.create({
      trigger: formRef.current,
      start: 'top 80%',
      once: true,
      onEnter: () => {
        gsap.from(fields, {
          y: 60,
          opacity: 0,
          stagger: 0.12,
          duration: 0.8,
          ease: 'power3.out',
        });
      },
    });

    return () => st.kill();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    setStatus({ text: '', type: '' });

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setStatus({ text: 'Message sent successfully! I\'ll get back to you soon.', type: 'success' });
        setFormData({ name: '', email: '', message: '' });
      } else {
        const data = await res.json();
        setStatus({ text: data.error || 'Something went wrong. Please try again.', type: 'error' });
      }
    } catch {
      setStatus({ text: 'Failed to send. Please try again later.', type: 'error' });
    }
    setSending(false);
  };

  return (
    <section className="contact" id="contact" ref={sectionRef}>
      <div className="contact-bg-canvas" ref={bgRef} />
      <div className="contact-container">
        <div className="contact-header">
          <div className="section-label" style={{ justifyContent: 'center' }}>Get In Touch</div>
          <h2>Let's Work<br />Together</h2>
          <p>Have a project in mind? Let's create something extraordinary.</p>
        </div>
        <form className="contact-form" ref={formRef} onSubmit={handleSubmit}>
          <div className="form-group">
            <input
              type="text"
              placeholder="Your Name"
              value={formData.name}
              onChange={(e) => setFormData(d => ({ ...d, name: e.target.value }))}
              required
            />
          </div>
          <div className="form-group">
            <input
              type="email"
              placeholder="Your Email"
              value={formData.email}
              onChange={(e) => setFormData(d => ({ ...d, email: e.target.value }))}
              required
            />
          </div>
          <div className="form-group">
            <textarea
              placeholder="Your Message"
              value={formData.message}
              onChange={(e) => setFormData(d => ({ ...d, message: e.target.value }))}
              required
            />
          </div>
          <button type="submit" className="submit-btn" disabled={sending}>
            {sending ? 'Sending...' : 'Send Message'}
          </button>
          {status.text && (
            <div className={`form-status ${status.type}`}>{status.text}</div>
          )}
        </form>
      </div>
    </section>
  );
}
