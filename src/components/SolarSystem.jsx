import React, { useRef } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import { TextureLoader } from 'three';
import { Text } from '@react-three/drei';

export default function SolarSystem() {
    const groupRef = useRef();

    // Load Planet Textures
    const [mercuryTex, venusTex, marsTex, jupiterTex] = useLoader(TextureLoader, [
        '/textures/mercury.jpg',
        '/textures/venus.jpg',
        '/textures/mars.jpg',
        '/textures/jupiter.jpg'
    ]);

    useFrame((state, delta) => {
        if (groupRef.current) {
            // Very slow rotation for the entire solar system orbits
            groupRef.current.rotation.y += delta * 0.05;
        }
    });

    return (
        <group position={[-200, 0, 0]} ref={groupRef}>
            {/* Mercury Orbit & Planet */}
            <mesh rotation={[Math.PI / 2, 0, 0]}>
                <ringGeometry args={[29.9, 30, 64]} />
                <meshBasicMaterial color="#ffffff" transparent opacity={0.1} side={2} />
            </mesh>
            <group position={[30, 0, 0]}>
                <mesh>
                    <sphereGeometry args={[0.5, 32, 32]} />
                    <meshStandardMaterial map={mercuryTex} roughness={0.8} />
                </mesh>
                <Text position={[0, 1.5, 0]} fontSize={1} color="#aaaaaa" anchorX="center" anchorY="middle">Mercury</Text>
            </group>

            {/* Venus Orbit & Planet */}
            <mesh rotation={[Math.PI / 2, 0, 0]}>
                <ringGeometry args={[54.9, 55, 64]} />
                <meshBasicMaterial color="#ffffff" transparent opacity={0.1} side={2} />
            </mesh>
            <group position={[40, 0, -38]}>
                <mesh>
                    <sphereGeometry args={[1.2, 32, 32]} />
                    <meshStandardMaterial map={venusTex} roughness={0.4} />
                </mesh>
                <Text position={[0, 2.5, 0]} fontSize={1.2} color="#eecb8b" anchorX="center" anchorY="middle">Venus</Text>
            </group>

            {/* Earth Orbit (Earth is already drawn, so just the ring) */}
            <mesh rotation={[Math.PI / 2, 0, 0]}>
                <ringGeometry args={[79.9, 80, 128]} />
                <meshBasicMaterial color="#ffffff" transparent opacity={0.15} side={2} />
            </mesh>

            {/* Mars Orbit & Planet */}
            <mesh rotation={[Math.PI / 2, 0, 0]}>
                <ringGeometry args={[119.9, 120, 128]} />
                <meshBasicMaterial color="#ffffff" transparent opacity={0.1} side={2} />
            </mesh>
            <group position={[-80, 0, 89]}>
                <mesh>
                    <sphereGeometry args={[0.8, 32, 32]} />
                    <meshStandardMaterial map={marsTex} roughness={0.7} />
                </mesh>
                <Text position={[0, 2, 0]} fontSize={1.5} color="#c1440e" anchorX="center" anchorY="middle">Mars</Text>
            </group>

            {/* Jupiter Orbit & Planet representation */}
            <mesh rotation={[Math.PI / 2, 0, 0]}>
                <ringGeometry args={[209.9, 210, 128]} />
                <meshBasicMaterial color="#ffffff" transparent opacity={0.05} side={2} />
            </mesh>
            <group position={[150, 0, 146]}>
                <mesh>
                    <sphereGeometry args={[6, 64, 64]} />
                    <meshStandardMaterial map={jupiterTex} roughness={0.5} />
                </mesh>
                <Text position={[0, 8, 0]} fontSize={2.5} color="#ddaa88" anchorX="center" anchorY="middle">Jupiter</Text>
            </group>
        </group>
    );
}
