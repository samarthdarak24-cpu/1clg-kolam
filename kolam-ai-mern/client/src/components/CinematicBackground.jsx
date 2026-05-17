import React, { useEffect, useRef } from 'react';

const CinematicBackground = () => {
  const canvasRef = useRef(null);
  const mouseRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationId = null;

    // Set dimensions
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Mouse movement tracker with lerping
    const handleMouseMove = (e) => {
      mouseRef.current.targetX = e.clientX;
      mouseRef.current.targetY = e.clientY;
    };
    window.addEventListener('mousemove', handleMouseMove);

    // Generate slow floating orbital particles
    const particleCount = 45;
    const particles = [];
    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        radius: Math.random() * 2 + 1,
        color: i % 2 === 0 ? 'rgba(168, 85, 247, 0.25)' : 'rgba(6, 182, 212, 0.25)', // purple & cyan
        speedX: (Math.random() - 0.5) * 0.3,
        speedY: (Math.random() - 0.5) * 0.3,
        angle: Math.random() * Math.PI * 2,
        orbitRadius: Math.random() * 50 + 20,
        orbitSpeed: (Math.random() - 0.5) * 0.005,
      });
    }

    let time = 0;

    const render = () => {
      time += 0.008;
      
      // Lerp mouse coordinates for smooth inertia motion
      const mouse = mouseRef.current;
      mouse.x += (mouse.targetX - mouse.x) * 0.08;
      mouse.y += (mouse.targetY - mouse.y) * 0.08;

      // Clear with very dark slate radial background
      ctx.fillStyle = '#02050e';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // 1. Draw glowing background radial gradient from center
      const radialGrad = ctx.createRadialGradient(
        canvas.width / 2, canvas.height / 2, 50,
        canvas.width / 2, canvas.height / 2, Math.max(canvas.width, canvas.height) * 0.8
      );
      radialGrad.addColorStop(0, 'rgba(15, 23, 42, 0.6)');
      radialGrad.addColorStop(0.5, 'rgba(8, 12, 24, 0.85)');
      radialGrad.addColorStop(1, '#02040a');
      ctx.fillStyle = radialGrad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // 2. Mouse-reactive light bloom spotlight
      const mouseGrad = ctx.createRadialGradient(
        mouse.x, mouse.y, 0,
        mouse.x, mouse.y, 350
      );
      mouseGrad.addColorStop(0, 'rgba(99, 102, 241, 0.07)');
      mouseGrad.addColorStop(0.5, 'rgba(99, 102, 241, 0.02)');
      mouseGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = mouseGrad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // 3. Draw soft, subtle neural-grid layout
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.015)';
      ctx.lineWidth = 1;
      const gridSpacing = 64;
      
      // Horizontal and vertical grid lines
      for (let x = 0; x < canvas.width; x += gridSpacing) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += gridSpacing) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      // 4. Trace slow flowing procedural symmetry waves (sacred lines)
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.03)'; // subtle glowing purple
      
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      
      // Draw concentric radial circles representing mandala grids
      for (let r = 100; r < Math.max(canvas.width, canvas.height); r += 150) {
        ctx.beginPath();
        // Pulsate radius softly
        const pulse = Math.sin(time + r * 0.005) * 8;
        ctx.arc(centerX, centerY, r + pulse, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Draw mirrored diagonal axes lines
      ctx.strokeStyle = 'rgba(6, 182, 212, 0.025)';
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(canvas.width, canvas.height);
      ctx.moveTo(canvas.width, 0); ctx.lineTo(0, canvas.height);
      ctx.stroke();

      // 5. Ambient glowing dots drawing
      particles.forEach((p, idx) => {
        // Orbit motion
        p.angle += p.orbitSpeed;
        const currentX = p.x + Math.cos(p.angle) * p.orbitRadius * 0.1;
        const currentY = p.y + Math.sin(p.angle) * p.orbitRadius * 0.1;

        // Move across screen slowly
        p.x += p.speedX;
        p.y += p.speedY;

        // Wrap boundaries
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        // Interaction with mouse: pull dots slightly closer on hover
        const dx = mouse.x - currentX;
        const dy = mouse.y - currentY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        let pullX = 0;
        let pullY = 0;
        if (dist < 280) {
          const force = (280 - dist) / 280;
          pullX = (dx / dist) * force * 1.5;
          pullY = (dy / dist) * force * 1.5;
        }

        // Draw particle
        ctx.beginPath();
        ctx.arc(currentX + pullX, currentY + pullY, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();

        // Draw connection lines to close particles (max distance 120px)
        for (let j = idx + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx2 = p2.x - p.x;
          const dy2 = p2.y - p.y;
          const dist2 = Math.sqrt(dx2 * dx2 + dy2 * dy2);
          if (dist2 < 120) {
            ctx.beginPath();
            ctx.moveTo(currentX + pullX, currentY + pullY);
            ctx.lineTo(p2.x, p2.y);
            // Dynamic alpha based on distance
            const alpha = (120 - dist2) / 120 * 0.05;
            ctx.strokeStyle = `rgba(168, 85, 247, ${alpha})`;
            ctx.stroke();
          }
        }
      });

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full -z-50 pointer-events-none"
      style={{ mixBlendMode: 'screen' }}
    />
  );
};

export default CinematicBackground;
