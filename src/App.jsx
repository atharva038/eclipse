import React, { useEffect, useState, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import Scene from './components/Scene';
import OverlayUI from './components/OverlayUI';

gsap.registerPlugin(ScrollTrigger);

function App() {
  const [lenis, setLenis] = useState(null);

  useEffect(() => {
    // Setup smooth scrolling with Lenis
    const lenisInstance = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // https://www.desmos.com/calculator/brs54l4xou
      direction: 'vertical',
      gestureDirection: 'vertical',
      smooth: true,
      mouseMultiplier: 1,
      smoothTouch: false,
      touchMultiplier: 2,
      infinite: false,
    });

    setLenis(lenisInstance);

    lenisInstance.on('scroll', ScrollTrigger.update);

    gsap.ticker.add((time) => {
      lenisInstance.raf(time * 1000);
    });

    gsap.ticker.lagSmoothing(0);

    return () => {
      lenisInstance.destroy();
    };
  }, []);

  return (
    <>
      <div className="canvas-container">
        <Canvas shadows camera={{ position: [-200, 350, 450], fov: 45 }}>
          <Suspense fallback={null}>
            <Scene />
          </Suspense>
        </Canvas>
      </div>

      <OverlayUI />

      {/* The scrollable area determining the duration of the animation */}
      <div className="scroll-content" />
    </>
  );
}

export default App;
