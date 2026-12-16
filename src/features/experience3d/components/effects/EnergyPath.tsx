
import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import {
    Color,
    Float32BufferAttribute,
    Mesh,
    MeshStandardMaterial,
    Object3D,

} from 'three';

import vertexShader from '../../shaders/energyPath.vert.glsl?raw';
import fragmentShader from '../../shaders/energyPath.frag.glsl?raw';

const PATH_NODE_NAME =
    'SIMON_|_continuous_S-curve_sky_trail_|_arched_composite_deck';

const VERTICES_PER_SECTION = 12;
const SECTION_COUNT = 49;

interface EnergyPathShader {
    uniforms: {
        uTime: { value: number };
        uEnergyColor: { value: Color };
        uSpeed: { value: number };
        uWidth: { value: number };
    };
}

export default function EnergyPath({
    scene,
}: {
    scene: Object3D;
}) {
    const shaderRef = useRef<EnergyPathShader | null>(null);
    const { invalidate, frameloop } = useThree();

    useEffect(() => {
        const path = scene.getObjectByName(PATH_NODE_NAME);

        if (!(path instanceof Mesh)) {
            console.error('[EnergyPath] Camino no encontrado.');
            return;
        }

        const originalGeometry = path.geometry;
        const originalMaterial = path.material;

        const geometry = originalGeometry.clone();

        const position = geometry.getAttribute('position');

        if (position.count !== 588) {
            console.error(
                '[EnergyPath] Geometría inesperada:',
                position.count
            );
            geometry.dispose();
            return;
        }

        // Generar coordenadas longitudinales.
        const progress = new Float32Array(position.count);

        for (let i = 0; i < position.count; i++) {
            const section = Math.floor(
                i / VERTICES_PER_SECTION
            );

            progress[i] = section / (SECTION_COUNT - 1);
        }

        geometry.setAttribute(
            'aPathProgress',
            new Float32BufferAttribute(progress, 1)
        );

        // Conservar el material PBR original.
        const originalMaterials = Array.isArray(originalMaterial)
            ? originalMaterial
            : [originalMaterial];

        if (
            originalMaterials.some(
                material => !(material instanceof MeshStandardMaterial)
            )
        ) {
            console.error(
                '[EnergyPath] Se esperaba MeshStandardMaterial.'
            );
            geometry.dispose();
            return;
        }

        const energyMaterials = originalMaterials.map(material => {
            const standardMaterial = material as MeshStandardMaterial;
            const energyMaterial = standardMaterial.clone();

            energyMaterial.onBeforeCompile = (shader) => {
                shader.uniforms.uTime = { value: 0 };
                shader.uniforms.uEnergyColor = {
                    value: new Color('#16dfff'),
                };
                shader.uniforms.uSpeed = { value: 0.16 };
                shader.uniforms.uWidth = { value: 0.045 };

                shader.vertexShader = shader.vertexShader.replace(
                    '#include <common>',
                    `#include <common>
${vertexShader}`
                );

                shader.vertexShader = shader.vertexShader.replace(
                    '#include <begin_vertex>',
                    `#include <begin_vertex>
vPathProgress = aPathProgress;`
                );

                shader.fragmentShader = shader.fragmentShader.replace(
                    '#include <common>',
                    `#include <common>
${fragmentShader}`
                );

                shader.fragmentShader = shader.fragmentShader.replace(
                    '#include <emissivemap_fragment>',
                    `#include <emissivemap_fragment>

float energyPulse = calculateEnergy();

totalEmissiveRadiance +=
  uEnergyColor * energyPulse * 2.5;`
                );

                shaderRef.current = shader as unknown as EnergyPathShader;
            };

            energyMaterial.customProgramCacheKey = () =>
                'simon-energy-path-v1';

            energyMaterial.needsUpdate = true;

            return energyMaterial;
        });

        path.geometry = geometry;
        path.material = Array.isArray(originalMaterial)
            ? energyMaterials
            : energyMaterials[0];

        console.info('[EnergyPath] Shader GLSL preparado.', {
            vertices: position.count,
            sections: SECTION_COUNT,
            materials: energyMaterials.length,
        });

        return () => {
            path.geometry = originalGeometry;
            path.material = originalMaterial;

            geometry.dispose();
            energyMaterials.forEach(material => material.dispose());

            shaderRef.current = null;
        };
    }, [scene]);

    // Animación de uniforms sin provocar renders de React.
    useFrame(({ clock }) => {
        const shader = shaderRef.current;

        if (!shader) return;

        shader.uniforms.uTime.value = clock.elapsedTime;

        // Mantener la animación cuando el Canvas usa frameloop demand.
        if (frameloop === 'demand') {
            invalidate();
        }
    });

    return null;
}
