import React, { useRef } from 'react';
import { useLoader, useFrame } from '@react-three/fiber';
import { TextureLoader, Color } from 'three';

export default function Moon({ progressRef }) {
    const materialRef = useRef();

    // Load Moon Textures
    const [moonMap, eclipseMap] = useLoader(TextureLoader, [
        '/textures/moon_1024.jpg',
        '/textures/eclipse.jpg'
    ]);

    // Ensure textures wrap seamlessly horizontally
    moonMap.wrapS = 1000; // THREE.RepeatWrapping
    eclipseMap.wrapS = 1000;
    eclipseMap.wrapT = 1000;

    // Repeat the texture twice horizontally so that it wraps completely around
    moonMap.repeat.set(2, 1);
    eclipseMap.repeat.set(2, 1);

    // Base colors for tinting
    const baseColor = new Color('#ffffff');
    const eclipseColor = new Color('#550000'); // Deep red for totality tinting

    useFrame(() => {
        if (!materialRef.current || !progressRef.current) return;

        const progress = progressRef.current.val;

        // Totality effect starts around progress 0.75
        let mixRatio = 0;
        if (progress > 0.75) {
            mixRatio = (progress - 0.75) / 0.15; // 0 to 1 scaling
            mixRatio = Math.min(Math.max(mixRatio, 0), 1);
        }

        // We can mimic the texture swap by blending the diffuse map colors
        // Since Three.js doesn't easily let us lerp two textures in a standard material without custom shaders,
        // we can harshly swap the map at the peak of totality (mixRatio > 0.8), but tint it smoothly leading up to it.

        if (mixRatio > 0.8) {
            if (materialRef.current.map !== eclipseMap) {
                materialRef.current.map = eclipseMap;
                materialRef.current.emissiveMap = eclipseMap;
                materialRef.current.needsUpdate = true;
            }
        } else {
            if (materialRef.current.map !== moonMap) {
                materialRef.current.map = moonMap;
                materialRef.current.emissiveMap = null;
                materialRef.current.needsUpdate = true;
            }
        }

        // Blend standard diffuse and eclipse red
        const currentColor = baseColor.clone().lerp(eclipseColor, mixRatio);
        materialRef.current.color.copy(currentColor);

        // Add subtle emission during totality to mimic atmospheric scattering glow and make the texture visible
        materialRef.current.emissive.copy(new Color('#ffffff'));
        materialRef.current.emissiveIntensity = mixRatio * 0.8;
    });

    return (
        <mesh castShadow receiveShadow rotation={[0, Math.PI, 0]}>
            {/* 
        Moon is smaller than Earth (Earth is radius 10)
        Let's make Moon radius 2.7
        Rotate Y by PI so the front of the texture faces Earth, and the seam is on the back
      */}
            <sphereGeometry args={[2.7, 64, 64]} />
            <meshStandardMaterial
                ref={materialRef}
                map={moonMap}
                roughness={1}
                metalness={0}
            />
        </mesh>
    );
}
