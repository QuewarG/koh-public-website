
uniform float uTime;
uniform vec3 uEnergyColor;
uniform float uSpeed;
uniform float uWidth;


varying float vPathProgress;

float calculateEnergy() {
    // Desplazamiento de la energía a lo largo del camino.
    float movingPosition = fract(uTime * uSpeed);

    // Distancia circular entre el pulso y el fragmento actual.
    float distanceToPulse = abs(
        vPathProgress - movingPosition
    );

    distanceToPulse = min(
        distanceToPulse,
        1.0 - distanceToPulse
    );

    // Banda luminosa con bordes suaves.
    float energy = 1.0 - smoothstep(
        0.0,
        uWidth,
        distanceToPulse
    );

    return energy;
}
