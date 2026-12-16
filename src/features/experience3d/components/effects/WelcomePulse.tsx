
import { useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import {
    AdditiveBlending,
    DoubleSide,
    PlaneGeometry,
    ShaderMaterial,
    Vector3,
} from 'three';

import vertexShader from '../../shaders/welcomePulse.vert.glsl?raw';
import fragmentShader from '../../shaders/welcomePulse.frag.glsl?raw';
import { SKYPORT_WELCOME_POSITION } from '../worldLayout';

export default function WelcomePulse() {
    const { invalidate, frameloop } = useThree();

    const geometry = useMemo(
        () => new PlaneGeometry(10.8, 10.8),
        []
    );

    const material = useMemo(
        () => new ShaderMaterial({
            uniforms: {
                uTime: { value: 0 },
                uPulseColor: {
                    value: new Vector3(0.0, 0.75, 1.0),
                },
                uSpeed: { value: 0.16 },
            },
            vertexShader,
            fragmentShader,
            transparent: true,
            blending: AdditiveBlending,
            depthWrite: false,
            side: DoubleSide,
            toneMapped: false,
        }),
        []
    );

    useFrame(({ clock }) => {
        material.uniforms.uTime.value = clock.elapsedTime;

        if (frameloop === 'demand') {
            invalidate();
        }
    });

    const [x, y, z] = SKYPORT_WELCOME_POSITION;

    return (
        <mesh
            name="SIMON welcome concentric GLSL pulses"
            geometry={geometry}
            material={material}
            position={[x, y + 0.08, z]}
            rotation={[-Math.PI / 2, 0, 0]}
            renderOrder={3}
        />
    );
}
