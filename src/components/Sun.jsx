import React, { useRef } from 'react';
import { useLoader, useFrame } from '@react-three/fiber';
import { TextureLoader } from 'three';

// The Sunlight is a simple directional light that casts a shadow mapping for the eclipse
// The Sunlight combines a bright distant sphere representing the Sun and a directional light for shadows

// The Sunlight is a simple directional light that casts a shadow mapping for the eclipse
// The Sunlight combines a bright distant sphere representing the Sun and a directional light for shadows

const sunVertexShader = `
varying vec2 vUv;
varying vec3 vPosition;
void main() {
    vUv = uv;
    vPosition = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

// Simple but elegant plasma noise shader using fragment coordinates
const sunFragmentShader = `
uniform float time;
uniform sampler2D sunTexture;
varying vec2 vUv;
varying vec3 vPosition;

// Classic 3D noise snippet function
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
float snoise(vec3 v) {
  const vec2  C = vec2(1.0/6.0, 1.0/3.0) ;
  const vec4  D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i  = floor(v + dot(v, C.yyy) );
  vec3 x0 = v - i + dot(i, C.xxx) ;
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min( g.xyz, l.zxy );
  vec3 i2 = max( g.xyz, l.zxy );
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute( permute( permute(
             i.z + vec4(0.0, i1.z, i2.z, 1.0 ))
           + i.y + vec4(0.0, i1.y, i2.y, 1.0 ))
           + i.x + vec4(0.0, i1.x, i2.x, 1.0 ));
  float n_ = 0.142857142857;
  vec3  ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_ );
  vec4 x = x_ *ns.x + ns.yyyy;
  vec4 y = y_ *ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4( x.xy, y.xy );
  vec4 b1 = vec4( x.zw, y.zw );
  vec4 s0 = floor(b0)*2.0 + 1.0;
  vec4 s1 = floor(b1)*2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy ;
  vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww ;
  vec3 p0 = vec3(a0.xy,h.x);
  vec3 p1 = vec3(a0.zw,h.y);
  vec3 p2 = vec3(a1.xy,h.z);
  vec3 p3 = vec3(a1.zw,h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2, p2), dot(p3,p3)));
  p0 *= norm.x;
  p1 *= norm.y;
  p2 *= norm.z;
  p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
  m = m * m;
  return 42.0 * dot( m*m, vec4( dot(p0,x0), dot(p1,x1),
                                dot(p2,x2), dot(p3,x3) ) );
}

void main() {
    // Determine base color from texture
    vec4 baseColor = texture2D(sunTexture, vUv);
    
    // Create animated noise field based on 3D surface position to avoid seams
    float noise1 = snoise(vPosition * 0.1 + time * 0.2);
    float noise2 = snoise(vPosition * 0.3 - time * 0.1);
    float combinedNoise = (noise1 + noise2) * 0.5;

    // Use noise to perturb a bright hot color palette
    vec3 hotColor = vec3(1.0, 0.9, 0.5); // Yellow/White hot
    vec3 midColor = vec3(1.0, 0.4, 0.0); // Orange mid
    vec3 darkColor = vec3(0.6, 0.0, 0.0); // Deep red cooler plasma

    vec3 finalColor = mix(darkColor, midColor, smoothstep(-0.5, 0.2, combinedNoise));
    finalColor = mix(finalColor, hotColor, smoothstep(0.2, 0.8, combinedNoise));

    // Blend texture with plasma and boost brightness
    gl_FragColor = vec4(mix(baseColor.rgb, finalColor, 0.6) * 1.5, 1.0);
}
`;

export default function SunLight() {
    const lightRef = useRef();
    const materialRef = useRef();

    // Load Sun texture
    const sunTexture = useLoader(TextureLoader, '/textures/sun.jpg');

    useFrame((state) => {
        if (materialRef.current) {
            materialRef.current.uniforms.time.value = state.clock.getElapsedTime();
        }
    });

    return (
        <>
            <directionalLight
                ref={lightRef}
                position={[-200, 0, 0]} // Positioned perfectly on the -X axis for eclipse alignment, moved further back
                intensity={20} // Slightly increased to compensate for distance
                color="#fff5e6" // slightly warm sunlight
                castShadow
                shadow-mapSize-width={4096} // Increased shadow res for precise umbra
                shadow-mapSize-height={4096}
                // Tuning the shadow camera bounds to ensure larger Earth and Moon are covered
                shadow-camera-left={-60}
                shadow-camera-right={60}
                shadow-camera-top={60}
                shadow-camera-bottom={-60}
                shadow-camera-near={100}
                shadow-camera-far={600}
                shadow-bias={-0.0005} // Adjusted shadow bias slightly
            />

            {/* Visual representation of the Sun with an animated shader material */}
            <mesh position={[-200, 0, 0]}>
                <sphereGeometry args={[40, 64, 64]} />
                <shaderMaterial
                    ref={materialRef}
                    vertexShader={sunVertexShader}
                    fragmentShader={sunFragmentShader}
                    uniforms={{
                        time: { value: 0 },
                        sunTexture: { value: sunTexture }
                    }}
                />
            </mesh>

            {/* Outer Corona Glow (Additive Blending) - scaled up for the new distance */}
            <mesh position={[-200, 0, 0]}>
                <sphereGeometry args={[45, 64, 64]} />
                <meshBasicMaterial
                    color="#ff4400"
                    transparent={true}
                    opacity={0.6}
                    blending={2} // THREE.AdditiveBlending is 2
                    depthWrite={false}
                />
            </mesh>

            {/* Huge subtle outer halo - scaled up */}
            <mesh position={[-200, 0, 0]}>
                <sphereGeometry args={[70, 64, 64]} />
                <meshBasicMaterial
                    color="#aa2200"
                    transparent={true}
                    opacity={0.3}
                    blending={2}
                    depthWrite={false}
                />
            </mesh>
        </>
    );
}
