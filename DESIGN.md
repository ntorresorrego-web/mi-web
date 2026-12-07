# DESIGN.md — Sistema Visual basado en Apple Human Interface Guidelines (HIG)

## 1. Filosofía y Atmósfera
- Principios rectores: Claridad, Deferencia y Profundidad.
- Estética limpia, sobria y contemporánea: mucho espacio en blanco, cero decoración innecesaria, sin gradientes estridentes ni sombras difusas pesadas.
- Cada sección tiene un único objetivo claro y un único llamado a la acción principal.

## 2. Paleta de Colores y Roles Semánticos
> Nota: Sustituir `--accent-primary` por el color institucional de la marca antes de publicar para mantener identidad propia.

### Modo Claro (Base principal)
- `--bg-primary`: #ffffff (lienzo principal)
- `--bg-secondary`: #f5f5f7 (secciones alternadas y tarjetas limpias)
- `--bg-elevated`: #ffffff (superficies elevadas)
- `--surface-glass`: rgba(255, 255, 255, 0.78) (barra de navegación fija)
- `--text-primary`: #1d1d1f (títulos y cuerpo principal)
- `--text-secondary`: rgba(29, 29, 31, 0.72) (subtítulos y descripciones)
- `--text-tertiary`: rgba(29, 29, 31, 0.48) (pies de foto, metadatos)
- `--separator`: rgba(60, 60, 67, 0.14) (divisores sutiles de 1px)
- `--accent-primary`: #0066cc (acción principal y enlaces — ajustar al color de marca)
- `--accent-hover`: #004499

### Secciones de Contraste Oscuro (Hero o bloques destacados opcionales)
- `--bg-dark`: #000000
- `--bg-dark-elevated`: #1c1c1e
- `--surface-glass-dark`: rgba(22, 22, 23, 0.80)
- `--text-on-dark`: #f5f5f7
- `--text-on-dark-secondary`: rgba(245, 245, 247, 0.72)
- `--accent-on-dark`: #2997ff

### Regla estricta de color
- Máximo UN color de acento por pantalla/sección. No mezclar múltiples tintes saturados.

## 3. Tipografía y Escala Óptica
- Familia principal: `-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", system-ui, "Segoe UI", Roboto, sans-serif`
- No sustituir por tipografías genéricas recargadas. Mantener `font-optical-sizing: auto;` y `-webkit-font-smoothing: antialiased;`.
- Escala tipográfica (escritorio -> móvil):
  - Display / Hero H1: 56px -> 36px | weight: 600 | line-height: 1.07 | letter-spacing: -0.025em
  - Título de sección H2: 40px -> 28px | weight: 600 | line-height: 1.12 | letter-spacing: -0.02em
  - Subtítulo H3: 24px -> 20px | weight: 600 | line-height: 1.22 | letter-spacing: -0.01em
  - Cuerpo principal: 17px | weight: 400 | line-height: 1.55 | max-width de lectura: 65ch
  - Texto secundario / UI: 14px–15px | weight: 400–500 | line-height: 1.45
  - Legal / etiquetas: 12px | weight: 400 | line-height: 1.4

## 4. Espaciado y Retícula (Base 8px)
- Unidad base: 8px (escala: 4, 8, 12, 16, 24, 32, 48, 64, 96, 120px).
- Ancho máximo de contenido: 1080px–1180px centrado con margen lateral mínimo de 20px en móvil y 32px en escritorio.
- Separación generosa entre secciones: 80px–120px en escritorio, 56px–72px en móvil.
- Objetivos táctiles (regla HIG): todo botón, enlace de menú o control interactivo debe tener un área clicable mínima de 44×44px.

## 5. Componentes
- **Navegación fija (Sticky Navbar):** Altura 48px–56px, fondo traslúcido (`backdrop-filter: saturate(180%) blur(20px)`), borde inferior de 1px `--separator`, máximo 5–6 enlaces limpios sin menús saturados.
- **Botón Primario (CTA):** Forma píldora (`border-radius: 980px`) o radio `12px`, relleno `--accent-primary`, texto blanco, `padding: 12px 24px`, peso 500–600, sin sombra.
- **Botón Secundario:** Fondo transparente, borde `1px solid --accent-primary`, texto `--accent-primary`, mismo radio que el primario.
- **Tarjetas (Cards):** Fondo `--bg-secondary` (#f5f5f7) sobre fondo blanco (o `--bg-elevated` sobre fondo gris), `border-radius: 18px`, `padding: 32px`, **sin bordes duros de 1px ni drop-shadows pesados**. La separación ocurre por contraste de superficie y espacio.
- **Formularios / Inputs:** Fondo `--bg-secondary`, sin borde grueso, `border-radius: 10px`, altura mínima 44px, foco visible con halo suave (`box-shadow: 0 0 0 4px rgba(0, 102, 204, 0.18)`).

## 6. Movimiento y Accesibilidad
- Transiciones rápidas y precisas: 150ms–260ms con curvas `cubic-bezier(0.25, 0.1, 0.25, 1)` (nunca animaciones lentas que retrasen la lectura).
- Respetar obligatoriamente `@media (prefers-reduced-motion: reduce)`.
- Contraste WCAG AA mínimo (4.5:1 en texto normal, 3:1 en texto grande).

## 7. Prohibiciones explícitas (Anti-patrones)
- NO usar sombras pesadas sobre tarjetas ni sobre superficies con `backdrop-filter`.
- NO poner múltiples colores de acento en una misma vista.
- NO usar bloques de texto largos sin jerarquía ni títulos genéricos con emojis.
- NO inventar métricas, testimonios, clientes ni fotos sin licencia.
