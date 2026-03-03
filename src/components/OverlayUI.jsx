import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function OverlayUI() {
  const wrapperRef = useRef(null);

  useEffect(() => {
    if (!wrapperRef.current) return;

    // We have 4 sections spanning from 0 to 1 of scroll progress
    // Section 1: 0 - 0.25
    // Section 2: 0.25 - 0.50
    // Section 3: 0.50 - 0.75
    // Section 4: 0.75 - 1.00

    const sections = gsap.utils.toArray('.section');

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: ".scroll-content",
        start: "top top",
        end: "bottom bottom",
        scrub: 1, // Smooth scrub
      }
    });

    // Animate Sections
    // Initial fade in for section 1
    tl.to(sections[0], { opacity: 1, duration: 0.05 }, 0);
    tl.to(sections[0], { opacity: 0, duration: 0.05 }, 0.20);

    tl.to(sections[1], { opacity: 1, duration: 0.05 }, 0.25);
    tl.to(sections[1], { opacity: 0, duration: 0.05 }, 0.45);

    tl.to(sections[2], { opacity: 1, duration: 0.05 }, 0.50);
    tl.to(sections[2], { opacity: 0, duration: 0.05 }, 0.70);

    tl.to(sections[3], { opacity: 1, duration: 0.05 }, 0.75);

    return () => {
      ScrollTrigger.getAll().forEach(t => t.kill());
    };
  }, []);

  return (
    <div className="sections-wrapper" ref={wrapperRef}>
      <div className="section align-left">
        <h2>Total Lunar Eclipse in India</h2>
        <p>Total Lunar Eclipse in India Today from 3:20 PM to 6:47 PM. A total lunar eclipse will take place across several time zones today. In this, the Moon moves from right to left, passing through Earth's shadow. In India, this first rare celestial event is going to occur at 3:20 pm and will end at 06:47 pm. 3 hours ago</p>
      </div>
      <div className="section align-left">
        <h2>Alignment.</h2>
        <p>Syzygy: when the Sun, Earth, and Moon align exactly or very closely so that an eclipse can occur.</p>
      </div>
      <div className="section align-left">
        <h2>Partial Eclipse.</h2>
        <p>The Moon passes through the Earth's penumbra and enters the umbra, distinctively darkening a portion of its surface.</p>
      </div>
      <div className="section align-left">
        <h2>Totality.</h2>
        <p>Within the deep shadow of the umbra, the Moon turns blood red. Earth's atmosphere scatters the blue light, letting only the longest red wavelengths reach the lunar surface—Rayleigh scattering.</p>
      </div>
    </div>
  );
}
