# Sprint 14 - Reconstrucción y estabilización del controlador del avatar

## Objetivo

Reconstruir integralmente el sistema de animación, locomoción, salto, colisiones y cámara de tercera persona del avatar en la experiencia inmersiva KOH / SIMON, logrando una navegación natural, estable y coherente sin alterar la geometría visual del mundo, la conexión BIENVENIDO-carretera, la landing, las demos ni la cámara Orbit de preview.

## Diagnóstico técnico (causas concretas)

1. **Desfase de 90° entre Bind Pose e IDLE respecto a la animación de caminata (`Avatar.tsx`)**:
   - En `public/models/simon-world.glb` (2.549 nodos, 1.345 mallas, 5 skins y 3 clips), la pose de reposo del rig (`Bind Pose`) orienta al personaje hacia `-X` con los brazos extendidos en pose A/T, mientras que el clip de caminata `Bip001|mixamo.com|Layer0` (`1,1667 s`, 135 canales, 45 nodos del rig `Bip001`) orienta la pelvis y el torso hacia `+Z`.
   - Anteriormente, el estado `IDLE` aplicaba un clip de solo 2 huesos (`Bip001 L UpperArm_12` y `Bip001 R UpperArm_26`) sobre la `Bind Pose`, lo que provocaba que en reposo o salto el avatar mirara 90° de lado (`+X` en lugar de `-Z`), se retorciera 90° al empezar a caminar, mantuviera piernas asimétricas y ejecutara `walkAction.reset()` abruptamente en cada transición.
   - `Bip001|Take 001|BaseLayer` (`67,2917 s`) solo anima los primeros `~1,2 s` con orientación `-X` y desplazamiento raíz, y `ArmatureAction` (`1,9583 s`) corresponde a otro esqueleto (`_rootJoint`/`dol_00`). **No existen clips dedicados de reposo, salto, caída ni aterrizaje en el GLB.**

2. **Deslizamiento de pies por desajuste entre zancada y `timeScale` (`Avatar.tsx`)**:
   - Al normalizar el avatar a `1,7 m` de altura visual (proporción chibi con cadera baja), la zancada completa medida en el clip `mixamo.com` es de `~0,761 m` por ciclo (`1,1667 s`), lo que equivale a `~0,652 m/s` a `timeScale = 1.0`. Con el tope anterior de `timeScale` (`[0.75, 1.15]`), los pies avanzaban visualmente `0,65 m/s` mientras el cuerpo físico se desplazaba a `1,8 m/s`, provocando deslizamiento visible.

3. **Vibraciones en carretera y paso abrupto Skyport → carretera (`WorldColliders.tsx` + `Avatar.tsx`)**:
   - La cápsula tenía `friction={0.7}`, generando arrastre contra paredes/barandas y frenado/impulsos verticales sobre bordes de triángulos.
   - La malla de carretera (`SIMON | continuous S-curve sky trail | arched composite deck`) incluía caras inferiores y laterales (`388` triángulos para `96` superiores) con vértices duplicados por cara plana. En la simulación Rapier, esto producía impulsos fantasma (`vy` de hasta `+0,25 m/s`) en las costuras internas y un salto vertical de `+0,867 m/s` al subir el escalón de `4,5 cm` entre Skyport (`y = 9,535`) y la carretera (`y = 9,58`).

4. **Errores en colliders de los cuatro puentes y edificios (`WorldColliders.tsx` + `worldLayout.ts`)**:
   - En el puente de Inventario (`bridgeIndex === 3`), `westToEast` era `false`, invirtiendo la dirección del perfil y colocando sus barandas de seguridad `1,3 m` **por debajo** de la cubierta.
   - En los puentes de Ventas y Compras, `WEST_BRIDGE_PROFILE` se extendía hasta `x = 0`, proyectando barandas invisibles `1,55 m` dentro de la carretera en Ventas y `0,52 m` en Compras.
   - Las cubiertas filtradas por malla de Ventas, Compras e Inventario incluían `~380` triángulos de las barandas superiores (`y ≈ 10,46 m`) dentro de la banda `|z - centerZ| <= 0,72`.
   - Los colliders de `Compras` y `Inventario` no cubrían el plinto/podio a nivel del suelo (`0,6–0,8 m` hacia el frente).

5. **Detección de suelo puntual y salto amortiguado (`PlayerMovement.tsx`)**:
   - El raycast central único podía fallar en bordes o costuras y el límite `MAX_GROUNDED_UPWARD_SPEED = 0.25` podía marcar `grounded = false` al subir una rampa de puente.
   - El impulso de salto dependía de `body.mass()` sobre el mismo frame en que `setLinvel` fijaba X/Z.

6. **Cámara bloqueada por límites invisibles (`ThirdPersonCamera.tsx`)**:
   - El raycast de oclusión de la cámara golpeaba los muros perimetrales invisibles de las islas (`3,6 m` de altura) y las barandas invisibles de puentes. En particular, al iniciar en el Skyport (radio `5,45 m`), la cámara a `7,6 m` quedaba detrás del límite invisible sur y se teletransportaba bruscamente hacia la espalda del avatar desde el primer frame.

## Arquitectura del controlador

### Máquina de estados de animación (`Avatar.tsx`)

Estados implementados: `IDLE`, `WALK`, `JUMP`, `FALL`, `LAND`.

- **Pose neutra de referencia**: se muestrean las dos fases simétricas de doble apoyo de `Bip001|mixamo.com|Layer0` (`t = 0` y `t = duration / 2`) promediando los 45 nodos del rig `Bip001` para obtener una postura erguida simétrica orientada a `+Z` con brazos relajados a los lados.
- **Clips ejecutados exclusivamente dentro de `AnimationMixer`** (sin escrituras directas sobre huesos posteriores a `mixer.update`):
  - `IDLE` (`LoopRepeat`, `2,8 s`): respiración sutil en `Bip001 Spine2_33`, `Bip001 Head_29` y hombros sobre la pose neutra `+Z`.
  - `WALK` (`Bip001|mixamo.com|Layer0`, `LoopRepeat`): `timeScale` sincronizado con la velocidad horizontal real (`horizontalSpeed / 0.652`, acotado a `[0.4, 3.2]`) para igualar el retroceso del pie en apoyo con el desplazamiento físico y evitar deslizamiento. Solo reinicia ciclo cuando su peso previo es `< 0.05`.
  - `JUMP`, `FALL`, `LAND` (`LoopOnce` clamped): poses conservadoras sintetizadas en el mismo espacio `+Z` del rig Mixamo (ligera flexión de rodillas, torso y balance de brazos), debido a que **el GLB no contiene clips de salto, caída ni aterrizaje**.
- **Transiciones y reglas**:
  - Histéresis de suelo (`GROUND_LOST_GRACE_SECONDS = 0.12 s` salvo `vy > 0.85` o `vy < -1.1`) para evitar falsos estados aéreos por un fotograma.
  - Mezcla suave por `MathUtils.damp` y normalización de pesos (`Σ weights = 1.0`), impidiendo que `IDLE` sobrescriba `JUMP`/`FALL`/`LAND` o que compitan clips incompatibles.

### Movimiento, salto y físicas (`PlayerMovement.tsx`, `WorldColliders.tsx`, `worldLayout.ts`)

- **Movimiento**: WASD y flechas equivalentes, vector horizontal relativo al `yaw` de la cámara inmersiva, normalización diagonal, velocidad constante (`1,8 m/s`), giro visual progresivo (`TURN_SPEED = 11`) y `delta` acotado (`<= 0.05 s`). Rapier es el único sistema que integra posición y gravedad.
- **Detección de suelo fiable**: `world.castShape` con esfera `Ball(0.24)` filtrando únicamente el grupo `WORLD` (`WORLD_QUERY_GROUPS`), cubriendo la huella del pie (`0,48 m` de diámetro) con `GROUND_NORMAL_MIN_Y = 0.55` y `jumpCooldownRef` (`0,18 s`) para no desactivar `grounded` en rampas ascendentes.
- **Salto único y parabólico**: flanco de subida en `Space` (no repite si se mantiene presionado, bloqueado en el aire), mecanismo único mediante `body.setLinvel({ x: moveX, y: JUMP_SPEED, z: moveZ })` con `JUMP_SPEED = 4.9 m/s`, `gravityScale = 1` (`-9,81 m/s²`), `linearDamping = 0.05`. Medido en Rapier 0.14.0: altura máxima `1,194 m` y tiempo de vuelo `0,983 s`.
- **Cápsula y colliders**:
  - Cápsula (`args={[0.42, 0.3]}`, centro `[0, 0.72, 0]`) con `friction={0}`, `restitution={0}` y `CoefficientCombineRule.Min`.
  - Superficies transitables filtradas a caras superiores (`normal.y >= 0.7`) usando `TrimeshCollider` con `TriMeshFlags.FIX_INTERNAL_EDGES`.
  - Rampa de transición invisible de `0,35 m` entre el borde del Skyport (`y = 9,535`) y la punta de la carretera (`y = 9,58`) conservando intacta la conexión visual `BIENVENIDO-carretera`.
  - Cuatro puentes con cubierta `CuboidCollider` continua superpuesta en ambos extremos y barandas laterales `CuboidCollider` estrictamente acotadas al tramo del puente (corrigiendo Inventario y Ventas/Compras).
  - Grupos de colisión separados: `WORLD` (suelos, puentes, carretera, edificios, barandas reales, postes, troncos, showroom) frente a `BOUNDARY` (límites perimetrales invisibles y guardarraíles invisibles de puentes).
  - Footprints de `Compras` y `Inventario` ampliados a sus plintos/podios de planta baja.

### Cámara inmersiva (`ThirdPersonCamera.tsx`, `PointerLockCameraInput.tsx`, `WorldCamera.tsx`)

- **Independencia total**: `WorldCamera.tsx` (OrbitControls de la miniatura en landing) permanece intacto y aislado en su propio `Canvas` y estado.
- **Tercera persona**: inicia detrás del avatar (`yaw = 0`, `pitch = 0.34`, distancia `5,8 m`, zoom con rueda en `[3.6, 8.8]`, reducción a `3,2 m` bajo el pórtico de `SIMON Suite`), rotación suave mediante arrastre de puntero/táctil (deshabilitada cuando hay una demo abierta).
- **Oclusión limpia**: usa `world.castShape` (`Ball(0.18)`) filtrando **exclusivamente `COLLISION_GROUP_WORLD`**, por lo que nunca rebota contra límites invisibles de islas ni barandas invisibles de puentes. Recuperación asimétrica (acercamiento rápido ante obstáculo, retorno suave al despejarse), resguardo mínimo sobre el suelo y recolocación instantánea tras recuperación de caída (`y < 8.25`).

## Historias de usuario

- **HU-14.1**: Como visitante, quiero que el avatar mire hacia el frente del recorrido desde el reposo, camine sin deslizar los pies y realice transiciones suaves entre reposo, caminata, salto y aterrizaje.
- **HU-14.2**: Como visitante, quiero desplazarme con WASD o flechas (incluidas diagonales normalizadas) y saltar una sola vez por pulsación de `Espacio` con trayectoria natural.
- **HU-14.3**: Como visitante, quiero recorrer las cinco islas, la carretera y los cuatro puentes sin vibraciones, bloqueos en bocas ni caídas por falta de barandas.
- **HU-14.4**: Como visitante, quiero una cámara en tercera persona estable que siga al avatar sin atravesar edificios ni saltar al acercarse a bordes invisibles, manteniendo intacta la vista previa Orbit de la landing.

## Tareas y criterios de aceptación

| ID | Prioridad | Tarea | Estado |
|---|---|---|---|
| SP14-01 | P0 | Auditar rig `Bip001`, orientación, dimensiones y clips de animación de `simon-world.glb`. | Completada mediante inspección directa del GLB y Three.js en Node. |
| SP14-02 | P0 | Reconstruir máquina de estados `IDLE/WALK/JUMP/FALL/LAND` alineada a `+Z` dentro de `AnimationMixer`. | Implementada en `Avatar.tsx`; validación visual en navegador pendiente. |
| SP14-03 | P0 | Sincronizar `timeScale` de caminata con velocidad física y corregir deslizamiento de pies. | Implementada; ajuste visual final pendiente en navegador. |
| SP14-04 | P0 | Migrar detección de suelo a `castShape`, unificar mecanismo de salto (`setLinvel`) y calibrar fricción/damping. | Implementada y verificada en simulación Rapier 0.14.0 (`1,194 m` ápice, `0,983 s` vuelo). |
| SP14-05 | P0 | Corregir barandas de Inventario/Ventas/Compras, filtrar superficies con `FIX_INTERNAL_EDGES`, añadir transición Skyport-carretera y ajustar podios de Compras/Inventario. | Implementada y verificada en simulación Rapier 0.14.0 sobre los 4 puentes y carretera. |
| SP14-06 | P0 | Separar grupos de colisión para evitar bloqueos de cámara con límites invisibles y suavizar oclusión por `castShape`. | Implementada; validación visual en navegador pendiente. |
| SP14-07 | P0 | Validar `tsc -b` y `npm run build` sin errores y documentar Sprint 14. | Completada. |

## Estado de implementación y validación

### Comprobaciones técnicas realizadas

- Inspección directa de nodos, huesos, skins y clips de `public/models/simon-world.glb` y `assets/3d/source/models/chibi_bald_business_man_walk.glb` con Three.js en Node.
- Simulación física aislada con `@dimforge/rapier3d-compat` 0.14.0 utilizando las mallas reales del GLB y los colliders reconstruidos:
  - Asentamiento en spawn (`y = 9,5338`, `grounded = true`) y consulta de cámara sin falsa colisión en spawn.
  - Cruce Skyport → carretera sin fotogramas sin suelo ni rebotes fantasma (`maxVy = 0,229 m/s`, `ungroundedFrames = 0`).
  - Salto único (`JUMP_SPEED = 4,9 m/s`, `linearDamping = 0,05`, `g = -9,81 m/s²`): ápice `+1,194 m`, vuelo `0,983 s`.
  - Cruce continuo de los cuatro puentes (Ventas, SIMON Suite, Compras e Inventario) con `ungroundedFrames = 0` y bloqueo lateral verificado en la baranda del puente de Inventario.
- Compilación TypeScript (`tsc -b`) y empaquetado de producción (`npm run build`).

### Validación manual pendiente en navegador (`npm run dev` → `/experiencia`)

1. **Reposo y caminata**: comprobar en spawn sobre `BIENVENIDO` que el avatar mira al recorrido (`-Z`), mantiene brazos naturales a los lados y no tuerce el torso ni desliza los pies al arrancar/detenerse.
2. **Cambios de dirección y diagonales**: probar `W/A/S/D`, flechas y combinaciones diagonales verificando giro progresivo y velocidad uniforme.
3. **Salto y aterrizaje**: probar pulsación única y mantenida de `Space`, comprobar altura, arco parabólico, imposibilidad de doble salto en el aire y suavidad de `JUMP → FALL → LAND`.
4. **Superficies y uniones**: recorrer las cinco islas, la carretera completa y la entrada/salida de los cuatro puentes en ambos sentidos verificando ausencia de vibraciones o atascos.
5. **Colisiones**: probar contacto contra edificios (incluidos plintos de Compras/Inventario y primer nivel de SIMON Suite), troncos de árboles, barandas del camino/puentes y bordes de islas.
6. **Cámara inmersiva y mouse**: arrastrar para orbitar, usar rueda para zoom, acercarse a edificios y bordes de islas comprobando que no atraviese geometría ni salte por límites invisibles.
7. **Independencia Orbit y recuperación**: orbitar en la miniatura de la landing antes de entrar a `/experiencia` y verificar recuperación tras caída controlada fuera de plataforma.
