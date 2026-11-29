import { ApiError } from "../api/httpClient.js";
import { UNAUTHORIZED_STATUS } from "../config.js";
import {
  formatCertificate,
  formatDomain,
  formatDomainAge,
  formatRiskScore,
  formatSecurityLevel,
} from "../formatters/verificationFormatter.js";
import { LINK_CHECK_MESSAGES, VERIFY_RESULT_MESSAGES } from "../messages.js";
import { buildCheckLinkUrl, getLinkFromQueryString, PAGES } from "../routes.js";
import { clearSession, isLoggedIn } from "../services/userService.js";
import { verifyLink } from "../services/verifyService.js";
import { restoreButton } from "../ui/button.js";
import { initValidatedForm } from "../ui/validatedForm.js";
import { linkCheckValidator } from "../validators/linkValidator.js";

/* O back-end consulta o servico a cada ~10s (ate ~60s). Enquanto isso o card
   mostra o estado "Verificando" com progresso estimado. */
const PROGRESS_LIMIT = 90;
const PROGRESS_TIME_CONSTANT_MS = 20000;
const PROGRESS_TICK_MS = 500;
const STEP_ACTIVATION_MS = [0, 1500, 8000];
const RESULT_REVEAL_DELAY_MS = 400;

const form = document.getElementById("verify-form");
const urlInput = form.elements.url;
const submitButton = form.querySelector('button[type="submit"]');

const resultCard = document.getElementById("verify-result");
const progressBar = document.getElementById("verify-progress");
const steps = [...document.querySelectorAll("#verify-steps .result-steps__item")];

const badge = document.getElementById("verify-badge");
const badgeLabel = document.getElementById("verify-badge-label");
const checkedUrl = document.getElementById("verify-checked-url");
const headline = document.getElementById("verify-headline");
const description = document.getElementById("verify-description");
const domainValue = document.getElementById("verify-domain");
const certificateValue = document.getElementById("verify-certificate");
const domainAgeValue = document.getElementById("verify-domain-age");
const securityLevelValue = document.getElementById("verify-security-level");
const riskScoreValue = document.getElementById("verify-risk-score");
const openLinkButton = document.getElementById("verify-open-link");
const verifyAgainButton = document.getElementById("verify-again");

const BADGE_BY_STATE = {
  safe: { className: "badge--safe", label: "Confiável" },
  unsafe: { className: "badge--unsafe", label: "Suspeito" },
};

let stopCheckingAnimation = () => {};

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function redirectToLogin() {
  window.location.replace(PAGES.login);
}

function isUnauthorized(error) {
  return error instanceof ApiError && error.status === UNAUTHORIZED_STATUS;
}

function setProgress(percent) {
  const rounded = Math.round(percent);
  progressBar.style.setProperty("--progress", `${rounded}%`);
  progressBar.setAttribute("aria-valuenow", String(rounded));
}

function setActiveStep(activeIndex) {
  steps.forEach((step, index) => {
    let state = "pending";
    if (index < activeIndex) state = "done";
    if (index === activeIndex) state = "active";
    step.dataset.stepState = state;
  });
}

function startCheckingAnimation() {
  const startedAt = Date.now();

  setProgress(0);
  setActiveStep(0);

  const stepTimers = STEP_ACTIVATION_MS.map((delay, index) =>
    setTimeout(() => setActiveStep(index), delay)
  );

  const progressTimer = setInterval(() => {
    const elapsed = Date.now() - startedAt;
    setProgress(PROGRESS_LIMIT * (1 - Math.exp(-elapsed / PROGRESS_TIME_CONSTANT_MS)));
  }, PROGRESS_TICK_MS);

  return () => {
    stepTimers.forEach(clearTimeout);
    clearInterval(progressTimer);
  };
}

function showChecking() {
  resultCard.dataset.state = "checking";
  resultCard.hidden = false;
  stopCheckingAnimation = startCheckingAnimation();
}

function hideResult() {
  stopCheckingAnimation();
  resultCard.hidden = true;
  delete resultCard.dataset.state;
}

function buildDescription(state, result) {
  const { description: baseText } = VERIFY_RESULT_MESSAGES[state];

  // No Suspeito, comeca pelo motivo informado pela API (ex.: "Possível risco: sinais de phishing.")
  return state === "unsafe" && result.message ? `${result.message} ${baseText}` : baseText;
}

function showResult(result, url) {
  const state = result.malicious ? "unsafe" : "safe";
  const badgeConfig = BADGE_BY_STATE[state];

  badge.className = `badge ${badgeConfig.className}`;
  badgeLabel.textContent = badgeConfig.label;
  checkedUrl.textContent = url;
  headline.textContent = VERIFY_RESULT_MESSAGES[state].headline;
  description.textContent = buildDescription(state, result);

  domainValue.textContent = formatDomain(result, url);
  certificateValue.textContent = formatCertificate(result.tls);
  domainAgeValue.textContent = formatDomainAge(result.domain?.ageDays);
  securityLevelValue.textContent = formatSecurityLevel(result.riskScore);
  riskScoreValue.textContent = formatRiskScore(result.riskScore);

  openLinkButton.href = url;

  resultCard.dataset.state = state;
}

async function runVerification(url) {
  window.history.replaceState(null, "", buildCheckLinkUrl(url));
  showChecking();

  try {
    const result = await verifyLink(url);

    stopCheckingAnimation();
    setActiveStep(steps.length);
    setProgress(100);
    await wait(RESULT_REVEAL_DELAY_MS);

    showResult(result, url);
  } catch (error) {
    hideResult();

    if (isUnauthorized(error)) {
      clearSession();
      redirectToLogin();
      return;
    }

    throw error;
  } finally {
    restoreButton(submitButton);
  }
}

function resetForNewCheck() {
  hideResult();
  urlInput.value = "";
  window.history.replaceState(null, "", PAGES.checkLink);
  urlInput.focus();
}

function initVerifyPage() {
  if (!isLoggedIn()) {
    redirectToLogin();
    return;
  }

  initValidatedForm({
    form,
    validator: linkCheckValidator,
    loadingLabel: LINK_CHECK_MESSAGES.submitting,
    fallbackErrorMessage: LINK_CHECK_MESSAGES.unexpectedError,
    onValidSubmit: ({ url }) => runVerification(url.trim()),
  });

  verifyAgainButton.addEventListener("click", resetForNewCheck);

  // Link vindo da Home (?url=...): ja inicia a verificacao
  const linkFromHome = getLinkFromQueryString(window.location.search);
  if (linkFromHome) {
    urlInput.value = linkFromHome;
    form.requestSubmit();
  }
}

initVerifyPage();
