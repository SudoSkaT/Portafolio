# Auditoría inicial del portafolio

Fecha: 2026-10-08. Diagnóstico previo a la actualización del sitio.

## Qué comunica

- Identidad: “Software · Backend · Automatización”, estudiante de Ingeniería de Software y desarrollador backend.
- Propuesta: automatización, arquitectura, Linux, redes Cisco, Python y gestión ágil.
- Formación: bachillerato y Universidad Manuela Beltrán (marcada como actual).
- Certificaciones/cursos enumerados: Cisco Packet Tracer, English for IT, Linux Unhatched, Python Essentials y Scrum Fundamentals Certified. No hay enlaces verificables a credenciales.
- Proyecto visible: capturas de DorkGen, con enlace al repositorio. No aparece Tunefold.
- Intereses: Python, AI, Linux, infraestructura/redes y comunicación. La visión aparece como texto genérico sobre sistemas escalables.

## Desactualización e incompletitud

El perfil reduce el trabajo actual a backend/automatización y no muestra Rust, sistemas, audio, TUI, concurrencia, persistencia o Android. “Especialista”, “experiencia en resolución de problemas complejos”, “arquitecturas escalables” y “gestión de proyectos de alto nivel” no tienen evidencia enlazada en este sitio. No se deben convertir en claims más fuertes sin evidencia adicional.

Tunefold aporta evidencia práctica directa para Rust, arquitectura modular, Tokio/async, SQLite, providers, reproducción y análisis multimedia, recomendación, TUI/CLI, pruebas y prácticas de ingeniería. El código Android demuestra una integración nativa considerable, aunque `android/README.md` define el host como runtime de prueba y reconoce que no es una aplicación de usuario terminada.

## Hallazgos técnicos del sitio

- JavaScript: `_setupHeroGlobe` usa `d3` y `topojson` globales; el callback también referencia `heroASCII` y `frames` no definidos. Una carga fallida de CDN deja sin inicializar el resto del controlador porque el error ocurre durante el arranque.
- Dependencias remotas innecesarias para el contenido: D3, TopoJSON, atlas mundial y Phosphor desde CDN; el globo no aporta información profesional.
- Rendimiento: el fondo compara todas las partículas entre sí en cada frame (coste cuadrático); el plasma genera hasta 27.000 caracteres por frame y actualiza el DOM continuamente. Hay varios intervalos y RAF sin ciclo de vida unificado.
- Accesibilidad: atributo `aria-label` duplicado en el preloader; carrusel se autoavanza sin detenerse ni anunciar correctamente su posición; indicador de scroll es un `div` con rol de botón; controles móviles y texto tienen errores de acentuación; controles de movimiento tienen estados y etiquetas ambiguos.
- Navegación/contenido: navegación solo enlaza certificaciones y “Sobre mí”; certificados están presentados bajo `selected-work`; secciones y títulos duplican información; educación carece de nombre del programa y fechas verificables; faltan enlaces claros a perfil GitHub y Tunefold.
- Mantenimiento: CSS extenso con reglas repetidas, clases heredadas sin uso, dependencias y animaciones acopladas al controlador global. No hay pipeline local ni framework de build.
- Responsive: hay breakpoints dedicados, pero reglas de grid/áreas se contradicen en algunos tamaños; el globo desaparece en tablet/móvil y el contenido depende de efectos que no son necesarios.

## Evidencia técnica revisada en Tunefold

- `Cargo.toml`: Rust 2021; crate `rlib` + `cdylib`; features `youtube`, `android`, `android-youtube`, `clipboard` y `rodio`; SQLite/SQLx, Tokio, rustfft, JNI y codecs Symphonia opcionales para Android.
- `src/domain/`, `catalog/`, `media/`, `playback/`, `infrastructure/`, `api/`, `app/`, `ui/`: límites de dominio, catálogo/proveedores, transporte y políticas de media, playback, infraestructura, composición y TUI.
- `src/analysis/`: FFT, PCM/features, RMS, onset/beat, bandas, anillo y engine; `src/visualization/`: render/engine; `src/recommendation/`: señales, perfil, scoring y ranker.
- `src/infrastructure/db.rs`, `migrations/`, `src/infrastructure/dirs.rs`: SQLite, migraciones y rutas locales XDG.
- `src/providers/mod.rs`: lyrics/LRCLIB se compila siempre; YouTube únicamente tras `youtube`. README y PRIVACY explican red y datos locales.
- Android: `src/platform/android.rs`, `android_decoder.rs`, `android_playback.rs`; bridge Java en `TunefoldBridge.java`; `ForegroundPlaybackService`, `PlaybackController`, `AudioTrackOutput`; Gradle ejecuta Cargo NDK para `arm64-v8a` y `x86_64`. Manifest con servicio media playback.
- `android/README.md`: runtime de integración/smoke test experimental, con reproducción, pausa, seek y análisis; no hay UI de biblioteca/descarga offline completa.
- `src/**` contiene pruebas unitarias y de integración; CI ejecuta fmt, Clippy, pruebas para builds default y YouTube y allowlist de licencias. `release.yml` construye releases oficiales y artefactos YouTube separados; las políticas documentan SemVer.
- `PRIVACY.md`, `SECURITY.md`, `THIRD_PARTY.md`, `CONTRIBUTING.md` y `docs/policies.md`: prácticas explícitas de datos, reporte, licencias y contribución.

## Narrativa y propuesta

Usar una progresión conceptual —backend/automatización, Linux/infraestructura, arquitectura y luego sistemas Rust, multimedia y multiplataforma— sin presentarla como cronología demostrada. El proyecto principal será Tunefold y la evidencia estará junto a cada capacidad. Rust y diseño modular se clasifican como práctica demostrable por el repositorio; Android como implementación experimental; C como exploración, según el contexto profesional aportado por el autor, sin atribuirle práctica en código. Las credenciales existentes se conservan como cursos/certificaciones declarados, sin fabricar enlaces ni números de certificado.

## Cambios propuestos

- Reorganizar `index.html` en perfil, proyecto destacado con arquitectura y evidencia, otros proyectos, capacidades clasificadas, formación/credenciales y contacto.
- Sustituir `css/styles.css` por una hoja compacta que conserve bento, fondo oscuro, acento verde y detalles ASCII con jerarquía, legibilidad y responsive simples.
- Reducir `js/main.js` a navegación móvil accesible y control de movimiento; retirar plasma/partículas, globo D3, carrusel automático, preloader y dependencias CDN.
- No introducir frameworks, llamadas a APIs ni generadores dinámicos; los datos existentes son pocos y el sitio es estático.
