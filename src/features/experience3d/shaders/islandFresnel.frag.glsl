
uniform vec3 uFresnelColor;
uniform float uFresnelIntensity;
uniform float uFresnelPower;

uniform float uTime;
uniform vec2 uIslandCenter;
uniform float uIslandRadius;
uniform float uPulseSpeed;
uniform vec3 uPulseColor;

varying vec3 vFresnelViewPosition;
varying vec3 vIslandWorldPosition;

float calculateFresnel(vec3 viewNormal) {
    vec3 viewDirection = normalize(vFresnelViewPosition);

    float fresnel = 1.0 - max(
        dot(normalize(viewNormal), viewDirection),
        0.0
    );

    return pow(fresnel, uFresnelPower);
}

float calculateIslandPulse() {
    vec2 offset = vIslandWorldPosition.xz - uIslandCenter;

    float distanceFromCenter = length(offset);
    float radialDistance = abs(distanceFromCenter - uIslandRadius);

    // Limita el efecto a una banda estrecha del perímetro.
    float ringMask = 1.0 - smoothstep(
        0.18,
        0.65,
        radialDistance
    );

    // Convierte el ángulo de la posición en un valor entre 0 y 1.
    float angle = atan(offset.y, offset.x);
    float pathProgress = fract(angle / 6.28318530718 + 1.0);

    // Posición de la luz viajera.
    float movingProgress = fract(uTime * uPulseSpeed);

    // Distancia angular: la estela queda detrás de la luz.
    float trailDistance = fract(
        movingProgress - pathProgress + 1.0
    );

    float lightHead = exp(
        -pow(trailDistance / 0.012, 2.0)
    );

    float lightTrail = exp(-trailDistance * 22.0);

    return ringMask * (
        lightHead * 1.8 +
        lightTrail * 0.55
    );
}
