
import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import {
    Color,
    Mesh,
    MeshStandardMaterial,
    Object3D,
    Vector2,
} from 'three';

import vertexShader from '../../shaders/islandFresnel.vert.glsl?raw';
import fragmentShader from '../../shaders/islandFresnel.frag.glsl?raw';

interface IslandShader {
    uniforms: {
        uTime: { value: number };
        uFresnelColor: { value: Color };
        uPulseColor: { value: Color };
        uFresnelIntensity: { value: number };
        uFresnelPower: { value: number };
        uIslandCenter: { value: Vector2 };
        uIslandRadius: { value: number };
        uPulseSpeed: { value: number };
    };
}

interface IslandConfig {
    center: [number, number];
    radius: number;
}

const ISLAND_CONFIG: Record<string, IslandConfig> = {
    '01__VENTAS_|_porcelain_deck': {
        center: [-13, 15],
        radius: 8.178,
    },
    '02__COMPRAS_|_porcelain_deck': {
        center: [-13, -15],
        radius: 7.896,
    },
    '03__INVENTARIO_|_porcelain_deck': {
        center: [13, -30],
        radius: 8.272,
    },
    'KOH__ARRIVAL_SKYPORT_|_porcelain_deck': {
        center: [0, 43],
        radius: 5.828,
    },
    'SIMON__EXPERIENCE_HUB_|_porcelain_deck': {
        center: [28, 0],
        radius: 8.648,
    },
};

export default function IslandFresnel({
    scene,
}: {
    scene: Object3D;
}) {
    const shaderInstances = useRef(new Set<IslandShader>());

    const { invalidate, frameloop } = useThree();

    useEffect(() => {
        const modifiedMeshes: {
            mesh: Mesh;
            originalMaterial: Mesh['material'];
            clonedMaterials: MeshStandardMaterial[];
        }[] = [];

        shaderInstances.current.clear();

        scene.traverse((node) => {
            if (!(node instanceof Mesh)) return;

            const config = ISLAND_CONFIG[node.name];

            if (!config) return;

            const originalMaterial = node.material;

            const originalMaterials = Array.isArray(originalMaterial)
                ? originalMaterial
                : [originalMaterial];

            if (
                originalMaterials.some(
                    material => !(material instanceof MeshStandardMaterial)
                )
            ) {
                console.error(
                    `[IslandFresnel] Material no compatible: ${node.name}`
                );
                return;
            }

            const clonedMaterials = originalMaterials.map((material) => {
                const fresnelMaterial = (
                    material as MeshStandardMaterial
                ).clone();

                fresnelMaterial.onBeforeCompile = (shader) => {
                    shader.uniforms.uTime = {
                        value: 0,
                    };

                    // Color del borde Fresnel.
                    shader.uniforms.uFresnelColor = {
                        value: new Color('#00E5FF'),
                    };

                    // Color independiente de la luz viajera.
                    shader.uniforms.uPulseColor = {
                        value: new Color('#A855F7'),
                    };

                    shader.uniforms.uFresnelIntensity = {
                        value: 4.0,
                    };

                    shader.uniforms.uFresnelPower = {
                        value: 1.4,
                    };

                    shader.uniforms.uIslandCenter = {
                        value: new Vector2(
                            config.center[0],
                            config.center[1]
                        ),
                    };

                    shader.uniforms.uIslandRadius = {
                        value: config.radius,
                    };

                    shader.uniforms.uPulseSpeed = {
                        value: 0.075,
                    };

                    shader.vertexShader = shader.vertexShader.replace(
                        '#include <common>',
                        `#include <common>
${vertexShader}`
                    );

                    shader.vertexShader = shader.vertexShader.replace(
                        '#include <begin_vertex>',
                        `#include <begin_vertex>

vIslandWorldPosition =
    (modelMatrix * vec4(transformed, 1.0)).xyz;`
                    );

                    shader.vertexShader = shader.vertexShader.replace(
                        '#include <project_vertex>',
                        `#include <project_vertex>

vFresnelViewPosition = -mvPosition.xyz;`
                    );

                    shader.fragmentShader = shader.fragmentShader.replace(
                        '#include <common>',
                        `#include <common>
${fragmentShader}`
                    );

                    shader.fragmentShader = shader.fragmentShader.replace(
                        '#include <emissivemap_fragment>',
                        `#include <emissivemap_fragment>

float fresnelEffect = calculateFresnel(normal);
float islandPulse = calculateIslandPulse();

// Resplandor rosa permanente en los bordes.
totalEmissiveRadiance +=
    uFresnelColor * fresnelEffect * uFresnelIntensity;

// Luz cian animada independiente.
totalEmissiveRadiance +=
    uPulseColor * islandPulse;`
                    );

                    shaderInstances.current.add(
                        shader as unknown as IslandShader
                    );
                };

                fresnelMaterial.customProgramCacheKey = () =>
                    'simon-island-fresnel-pulse-v3';

                fresnelMaterial.needsUpdate = true;

                return fresnelMaterial;
            });

            node.material = Array.isArray(originalMaterial)
                ? clonedMaterials
                : clonedMaterials[0];

            modifiedMeshes.push({
                mesh: node,
                originalMaterial,
                clonedMaterials,
            });
        });

        console.info(
            `[IslandFresnel] Superficies preparadas: ${modifiedMeshes.length}/5`
        );

        if (modifiedMeshes.length !== 5) {
            console.warn(
                '[IslandFresnel] No se encontraron las cinco superficies esperadas.'
            );
        }

        return () => {
            modifiedMeshes.forEach((entry) => {
                entry.mesh.material = entry.originalMaterial;

                entry.clonedMaterials.forEach((material) => {
                    material.dispose();
                });
            });

            shaderInstances.current.clear();
        };
    }, [scene]);

    // Animación GLSL sin provocar renders de React.
    useFrame(({ clock }) => {
        shaderInstances.current.forEach((shader) => {
            shader.uniforms.uTime.value = clock.elapsedTime;
        });

        if (frameloop === 'demand' && shaderInstances.current.size > 0) {
            invalidate();
        }
    });

    return null;
}
