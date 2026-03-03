import React, { useRef, useLayoutEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import Earth from './Earth';
import Moon from './Moon';
import Sun from './Sun';
import SolarSystem from './SolarSystem';

gsap.registerPlugin(ScrollTrigger);

export default function Scene() {
    const { camera } = useThree();
    const moonRef = useRef();
    const earthRef = useRef();

    // Dummy object to tween values that we apply in useFrame
    const tlProgress = useRef({ val: 0 });

    useLayoutEffect(() => {
        // Basic context for GSAP
        let ctx = gsap.context(() => {
            const tl = gsap.timeline({
                scrollTrigger: {
                    trigger: ".scroll-content",
                    start: "top top",
                    end: "bottom bottom",
                    scrub: 1, // Smooth scrub
                }
            });

            tl.to(tlProgress.current, {
                val: 1,
                ease: "none"
            });
        });

        return () => ctx.revert();
    }, []);

    useFrame((state, delta) => {
        const progress = tlProgress.current.val;

        // 1. Earth Rotation (constant gentle rotation)
        if (earthRef.current) {
            earthRef.current.rotation.y += delta * 0.05;
        }

        // 2. Moon Orbit (Eclipse progression)
        // Earth is at (0,0,0). Sun is at (-40, 0, 0).
        // Shadow is cast perfectly down the +X axis.
        if (moonRef.current) {
            // Moon path: crosses the +X axis exactly at progress = 1 (Z=0)
            const moonZ = 50 - 50 * progress;
            const moonX = 35;

            moonRef.current.position.set(moonX, 0, moonZ);

            // Make the moon slowly rotate
            moonRef.current.rotation.y += delta * 0.1;

            // 3. Cinematic Camera Movement
            // Sweep from Solar System Intro -> Sun -> Earth -> Moon
            let camX, camY, camZ, lookX, lookY, lookZ;

            if (progress < 0.2) {
                // Intro: Look top-down on the entire solar system centered on the Sun (-200,0,0)
                const localP = progress / 0.2; // 0 to 1

                // Camera starts very high and drawn back to see outer orbits
                camX = -200 + (60 * localP);  // Moves from -200 to -140
                camY = 350 - (200 * localP); // Moves from 350 (high) to 150
                camZ = 450 - (250 * localP); // Moves from 450 (far back) to 200

                // Keep the Sun exactly centered in the view
                lookX = -200;
                lookY = 0;
                lookZ = 0;
            } else if (progress < 0.45) {
                // Section 1: Intro Text. Focus on Sun and Earth alignment panning
                const localP = (progress - 0.2) / 0.25; // 0 to 1

                camX = -140 + (100 * localP); // -140 to -40
                camY = 150 - (100 * localP); // 150 to 50
                camZ = 200 - (120 * localP); // 200 to 80

                // Pan gaze from Sun (-200) towards Earth (0)
                lookX = -200 + (100 * localP); // -200 to -100
                lookY = 0;
                lookZ = 0;
            } else if (progress < 0.7) {
                // Section 2: Alignment. See Earth and Moon
                const localP = (progress - 0.45) / 0.25; // 0 to 1
                camX = -40 + (90 * localP); // -40 to 50
                camY = 50 - (30 * localP); // 50 to 20
                camZ = 80 - (40 * localP); // 80 to 40

                lookX = -100 + (100 + moonX) * localP; // -100 to moonX
                lookY = 0;
                lookZ = 0 + (moonZ * localP);
            } else {
                // Section 3: Partial / Totality. Close up on Moon
                // Move behind the moon looking back at Earth and Sun
                const localP = (progress - 0.7) / 0.3; // 0 to 1
                camX = 50 + (70 * localP); // ends at 120 (less zoomed, perfectly aligned!)
                camY = 20 - (20 * localP); // ends at 0
                camZ = 40 - (40 * localP); // ends at 0

                lookX = moonX - (moonX * localP); // ends at 0 (Earth)
                // match the Sun level
                lookY = 0;
                lookZ = moonZ - (moonZ * localP); // ends at 0
            }

            camera.position.x = camX;
            camera.position.y = camY;
            camera.position.z = camZ;

            camera.lookAt(lookX, lookY, lookZ);
        }
    });

    return (
        <>
            {/* Background lighting & Environment */}
            <color attach="background" args={['#010103']} />
            <ambientLight intensity={0.02} />

            {/* Added High-Density Stars for cinematic deep space feel */}
            <Stars radius={200} depth={100} count={10000} factor={6} saturation={0} fade speed={1} />

            {/* The Sun (Visual Only) */}
            <Sun />

            {/* Hidden Planets as requested */}
            {/* <SolarSystem /> */}

            {/* Earth */}
            <group ref={earthRef}>
                <Earth />
            </group>

            {/* Moon attached to Earth's orbit, we control its absolute position via useFrame */}
            <group ref={moonRef}>
                <Moon progressRef={tlProgress} />
            </group>
        </>
    );
}
