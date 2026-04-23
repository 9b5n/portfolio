import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const skillCategories = [
  {
    title: 'Frontend',
    icon: '⚛️',
    skills: ['React', 'Next.js', 'Vue.js', 'TypeScript'],
    level: [95, 92, 78, 90],
  },
  {
    title: '3D & Creative',
    icon: '🎮',
    skills: ['Three.js', 'WebGL', 'GSAP', 'Shaders'],
    level: [88, 85, 92, 80],
  },
  {
    title: 'Backend',
    icon: '🚀',
    skills: ['Node.js', 'Express', 'MongoDB', 'PostgreSQL'],
    level: [90, 88, 85, 82],
  },
  {
    title: 'Design & Tools',
    icon: '🎨',
    skills: ['Figma', 'UI/UX', 'Motion Design', 'Tailwind'],
    level: [88, 90, 85, 95],
  },
];

export default function Skills() {
  const globeRef = useRef(null);

  useEffect(() => {
    if (!globeRef.current) return;
    const container = globeRef.current;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(500, 500);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);
    camera.position.z = 4;

    // Globe wireframe
    const globeGeo = new THREE.SphereGeometry(1.8, 32, 32);
    const globeMat = new THREE.MeshBasicMaterial({
      color: 0x6c63ff,
      wireframe: true,
      transparent: true,
      opacity: 0.08,
    });
    const globe = new THREE.Mesh(globeGeo, globeMat);
    scene.add(globe);

    // Equator ring
    const ringGeo = new THREE.RingGeometry(1.85, 1.9, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x6c63ff,
      transparent: true,
      opacity: 0.15,
      side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2;
    scene.add(ring);

    // Second ring
    const ring2Geo = new THREE.RingGeometry(2.0, 2.04, 64);
    const ring2Mat = new THREE.MeshBasicMaterial({
      color: 0x00d4ff,
      transparent: true,
      opacity: 0.08,
      side: THREE.DoubleSide,
    });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.x = Math.PI / 3;
    ring2.rotation.z = Math.PI / 4;
    scene.add(ring2);

    // Skill nodes on the globe surface
    const nodes = [];
    const nodePositions = [
      [1.5, 0.8, 0.5],
      [-0.7, 1.4, 0.9],
      [0.3, -1.2, 1.1],
      [-1.3, -0.5, 1.0],
      [1.0, -0.9, -1.0],
      [0.5, 1.3, -0.8],
      [-1.1, 0.3, -1.2],
      [-0.2, -0.8, -1.5],
    ];

    const nodeColors = [0x6c63ff, 0x00d4ff, 0xff6b9d, 0xffd93d, 0x4ecdc4, 0x6c63ff, 0x00d4ff, 0xff6b9d];

    nodePositions.forEach((pos, i) => {
      // Core sphere
      const nodeGeo = new THREE.SphereGeometry(0.06, 12, 12);
      const nodeMat = new THREE.MeshBasicMaterial({
        color: nodeColors[i],
        transparent: true,
        opacity: 0.9,
      });
      const node = new THREE.Mesh(nodeGeo, nodeMat);
      node.position.set(...pos);
      scene.add(node);
      nodes.push(node);

      // Glow
      const glowGeo = new THREE.SphereGeometry(0.12, 12, 12);
      const glowMat = new THREE.MeshBasicMaterial({
        color: nodeColors[i],
        transparent: true,
        opacity: 0.15,
      });
      const glow = new THREE.Mesh(glowGeo, glowMat);
      glow.position.set(...pos);
      scene.add(glow);
    });

    // Connect nodes with lines
    const lineGroup = new THREE.Group();
    for (let i = 0; i < nodePositions.length; i++) {
      for (let j = i + 1; j < nodePositions.length; j++) {
        const dist = new THREE.Vector3(...nodePositions[i]).distanceTo(new THREE.Vector3(...nodePositions[j]));
        if (dist < 2.5) {
          const lineGeo = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(...nodePositions[i]),
            new THREE.Vector3(...nodePositions[j]),
          ]);
          const lineMat = new THREE.LineBasicMaterial({
            color: 0x6c63ff,
            transparent: true,
            opacity: 0.06,
          });
          const line = new THREE.Line(lineGeo, lineMat);
          lineGroup.add(line);
        }
      }
    }
    scene.add(lineGroup);

    // Mouse interaction
    let isDragging = false;
    let prevMouse = { x: 0, y: 0 };
    let rotVelocity = { x: 0, y: 0 };

    const handleMouseDown = (e) => {
      isDragging = true;
      prevMouse = { x: e.clientX, y: e.clientY };
    };
    const handleMouseMove = (e) => {
      if (!isDragging) return;
      const dx = e.clientX - prevMouse.x;
      const dy = e.clientY - prevMouse.y;
      rotVelocity.x = dy * 0.005;
      rotVelocity.y = dx * 0.005;
      prevMouse = { x: e.clientX, y: e.clientY };
    };
    const handleMouseUp = () => { isDragging = false; };

    container.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    let frame;
    const clock = new THREE.Clock();
    const animate = () => {
      frame = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (!isDragging) {
        globe.rotation.y += 0.003;
        ring.rotation.z += 0.002;
        ring2.rotation.z -= 0.001;
        rotVelocity.x *= 0.95;
        rotVelocity.y *= 0.95;
      }

      globe.rotation.x += rotVelocity.x;
      globe.rotation.y += rotVelocity.y;
      lineGroup.rotation.x = globe.rotation.x;
      lineGroup.rotation.y = globe.rotation.y;

      nodes.forEach((node, i) => {
        const scale = 1 + Math.sin(t * 2 + i) * 0.2;
        node.scale.set(scale, scale, scale);
      });

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      container.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      cancelAnimationFrame(frame);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <section className="skills" id="skills">
      <div className="skills-container">
        <div className="skills-text">
          <div className="section-label">Expertise</div>
          <h2>Skills &<br />Technologies</h2>
          <p>
            Continuously evolving my toolkit to stay at the forefront
            of modern web development and creative technology.
          </p>
          <div className="skills-list">
            {skillCategories.map((cat, i) => (
              <div key={i} className="skill-item">
                <div className="skill-icon">{cat.icon}</div>
                <div>
                  <span className="skill-name" style={{ fontWeight: 600 }}>{cat.title}</span>
                  <div style={{
                    fontSize: '0.7rem',
                    color: 'var(--color-text-muted)',
                    fontFamily: 'var(--font-secondary)',
                    fontWeight: 300,
                    marginTop: '2px',
                  }}>
                    {cat.skills.join(' · ')}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="skills-globe-container" ref={globeRef} />
      </div>
    </section>
  );
}
