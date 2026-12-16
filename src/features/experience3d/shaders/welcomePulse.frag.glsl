

uniform float uTime;
uniform vec3 uPulseColor;
uniform float uSpeed;

varying vec2 vUv;

float ringPulse(float radius, float phase) {
    float progress = fract(uTime * uSpeed + phase);

    float distanceToRing = abs(radius - progress);

    float ring = 1.0 - smoothstep(
        0.012,
        0.045,
        distanceToRing
    );

    float glow = exp(-distanceToRing * 35.0) * 0.35;

    return ring + glow;
}

void main() {
    vec2 centeredUv = (vUv - 0.5) * 2.0;
    float radius = length(centeredUv);

    float pulse1 = ringPulse(radius, 0.0);
    float pulse2 = ringPulse(radius, 0.33);
    float pulse3 = ringPulse(radius, 0.66);

    float energy = pulse1 + pulse2 + pulse3;

    float circularMask = 1.0 - smoothstep(
        0.92,
        1.0,
        radius
    );

    float alpha = clamp(energy * circularMask, 0.0, 0.85);

    gl_FragColor = vec4(
        uPulseColor * energy * circularMask * 1.8,
        alpha
    );
}
