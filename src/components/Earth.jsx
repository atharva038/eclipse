import React, { useRef } from 'react';
import { useLoader, useFrame } from '@react-three/fiber';
import { TextureLoader, Color } from 'three';

export default function Earth() {
    const cloudsRef = useRef();

    // Load textures
    const [colorMap, specularMap, normalMap, cloudsMap] = useLoader(TextureLoader, [
        '/textures/earth_atmos_2048.jpg',
        '/textures/earth_specular_2048.jpg',
        '/textures/earth_normal_2048.jpg',
        '/textures/earth_clouds_1024.png'
    ]);

    useFrame((state, delta) => {
        // Cloud layer rotates slightly faster than the earth itself
        if (cloudsRef.current) {
            cloudsRef.current.rotation.y += delta * 0.08;
        }
    });

    return (
        <group>
            {/* Earth Surface */}
            <mesh receiveShadow castShadow>
                <sphereGeometry args={[10, 64, 64]} />
                <meshStandardMaterial
                    map={colorMap}
                    roughnessMap={specularMap}
                    normalMap={normalMap}
                    roughness={0.8}
                    metalness={0.1}
                />
            </mesh>

            {/* Cloud Layer (Slightly larger sphere with transparent cloud texture) */}
            <mesh ref={cloudsRef} receiveShadow>
                <sphereGeometry args={[10.1, 64, 64]} />
                <meshStandardMaterial
                    map={cloudsMap}
                    transparent={true}
                    opacity={0.8}
                    blending={2} // Subtractive/Additive
                    side={2} // DoubleSide
                    depthWrite={false}
                />
            </mesh>
        </group>
    );
}
