/* Converte os dados do POST /verify nos textos do card de resultado
   (linhas do prototipo: Selo de Autenticacao, Idade do Site,
   Nivel de Seguranca e Score de Risco). */

const UNKNOWN = "Desconhecida";

/* riskScore (0-100) calculado no back-end */
const LOW_RISK_LIMIT = 30;
const HIGH_RISK_LIMIT = 70;

const DAYS_PER_MONTH = 30;
const DAYS_PER_YEAR = 365;

function pluralize(count, singular, plural) {
  return `${count} ${count === 1 ? singular : plural}`;
}

export function formatDomain(result, url) {
  if (result.domain?.name) return result.domain.name;

  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

/* Certificado SSL: emissor presente e ainda dentro da validade */
export function formatCertificate(tls) {
  if (!tls?.issuer) return "Não encontrado";

  const { validDays, ageDays } = tls;
  if (typeof validDays === "number" && typeof ageDays === "number" && ageDays > validDays) {
    return "Expirado";
  }

  return "Válido";
}

export function formatDomainAge(ageDays) {
  if (typeof ageDays !== "number" || ageDays < 0) return UNKNOWN;

  if (ageDays < DAYS_PER_MONTH) return pluralize(ageDays, "dia", "dias");
  if (ageDays < DAYS_PER_YEAR) {
    return pluralize(Math.floor(ageDays / DAYS_PER_MONTH), "mês", "meses");
  }
  return pluralize(Math.floor(ageDays / DAYS_PER_YEAR), "ano", "anos");
}

function getRiskLevel(riskScore) {
  if (riskScore < LOW_RISK_LIMIT) return "low";
  if (riskScore < HIGH_RISK_LIMIT) return "medium";
  return "high";
}

const SECURITY_LEVEL_LABEL = { low: "Alto", medium: "Médio", high: "Baixo" };
const RISK_LEVEL_LABEL = { low: "Baixo", medium: "Médio", high: "Alto" };

export function formatSecurityLevel(riskScore) {
  if (typeof riskScore !== "number") return UNKNOWN;
  return SECURITY_LEVEL_LABEL[getRiskLevel(riskScore)];
}

export function formatRiskScore(riskScore) {
  if (typeof riskScore !== "number") return UNKNOWN;
  return `${RISK_LEVEL_LABEL[getRiskLevel(riskScore)]} (${riskScore}/100)`;
}
