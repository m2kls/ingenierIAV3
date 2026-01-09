export function buildStructuredAnswer(
  subjectName: string,
  mode: "step" | "fast",
  userQuestion: string,
  coreAnswer: string
) {
  const isFast = mode === "fast";
  const intro = `### ${subjectName} · Respuesta ${isFast ? "RÁPIDA" : "PASO A PASO"}\n`;
  const vars = `#### 1) Variables y datos (con unidades)\n- (Si hay valores en el enunciado, los listamos aquí con unidades)\n`;
  const model = `#### 2) Modelo e hipótesis\n- Qué se asume (linealidad, rozamiento despreciable, régimen estacionario, etc.)\n`;
  const theory = `#### 3) Teoría / teoremas / métodos\n- Marco y método principal (Newton, Gauss, Euler-Lagrange, series, etc.)\n`;
  const steps = isFast ? `#### 4) Desarrollo\n${coreAnswer}\n` : `#### 4) Desarrollo paso a paso\n${coreAnswer}\n`;
  const checks = `#### 5) Resultado y comprobaciones\n- **Unidades**: homogeneidad dimensional.\n- **Plausibilidad**: casos límite / orden de magnitud.\n`;
  return [intro, vars, model, theory, steps, checks].join("\n");
}

export function generateDemoAnswer(subjectName: string, q: string) {
  const lower = q.toLowerCase();
  if (/(integral|deriv|serie|taylor|fourier|laplace)/.test(lower)) {
    return [
      `- Identifica dominio y condición inicial (si existe).`,
      `- Aplica el método estándar (sustitución, partes, transformada, etc.).`,
      `- Simplifica y presenta el resultado.`,
      `- Verifica derivando/integrando o con un caso límite.`
    ].join("\n");
  }
  if (/(gauss|coulomb|ampere|faraday|maxwell|campo|electro|magnet)/.test(lower)) {
    return [
      `- Dibuja la geometría y define simetrías.`,
      `- Escoge Gauss/Ampère/Faraday según la simetría.`,
      `- Plantea la integral y despeja la magnitud.`,
      `- Aplica condiciones de contorno y verifica unidades.`
    ].join("\n");
  }
  if (/(newton|fuerza|energia|trabajo|momento|torque|oscil)/.test(lower)) {
    return [
      `- Haz un diagrama de fuerzas y define ejes.`,
      `- Plantea $\sum F = m a$ o conservación de energía.`,
      `- Resuelve para lo pedido y comprueba unidades/casos límite.`
    ].join("\n");
  }
  return [
    `- Define variables y qué se pide.`,
    `- Elige el método del tema.`,
    `- Resuelve y verifica unidades.`
  ].join("\n");
}
