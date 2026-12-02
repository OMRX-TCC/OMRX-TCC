import { CERTIFICATE_STATUS_MESSAGES } from "../messages.js";

const UNKNOWN = "Desconhecida";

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

export function formatCertificate(tls) {
  const { validDays, ageDays } = tls ?? {};
  if (typeof validDays !== "number" || typeof ageDays !== "number") {
    return CERTIFICATE_STATUS_MESSAGES.notFound;
  }

  return ageDays > validDays ? CERTIFICATE_STATUS_MESSAGES.invalid : CERTIFICATE_STATUS_MESSAGES.valid;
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
