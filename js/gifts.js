const guest = window.currentGuest;
PublicCommon.setupNavbar();
PublicCommon.setupLogout();
PublicCommon.showGuestName(guest);
updateGuestSpecificCopy();

function renderGiftsHeroTitle(title, text) {
  if (!title) {
    return;
  }

  const heart = document.createElement("span");
  heart.className = "hero-title-heart";
  heart.textContent = "💜";

  title.replaceChildren(document.createTextNode(`${text} `), heart);
}

function updateGuestSpecificCopy() {
  const title = document.getElementById("giftsHeroTitle");
  const tutorialContactButton = document.getElementById(
    "giftTutorialContactButton",
  );
  const isCoupleInvite = guest?.invite_type === "couple";

  if (tutorialContactButton) {
    tutorialContactButton.textContent = isCoupleInvite
      ? "Ainda têm dúvidas? Falem com os noivos"
      : "Ainda tem dúvida? Fale com os noivos";
  }

  if (!isCoupleInvite) {
    renderGiftsHeroTitle(title, "Compartilhe esse momento conosco");
    return;
  }

  const description = document.getElementById("giftsHeroDescription");
  const purchaseMethodModalTitle = document.getElementById(
    "purchaseMethodModalTitle",
  );
  const purchaseMethodModalDescription = document.getElementById(
    "purchaseMethodModalDescription",
  );

  if (title) {
    renderGiftsHeroTitle(title, "Compartilhem esse momento conosco");
  }

  if (description) {
    description.textContent =
      "A presença de vocês é o nosso maior presente. Mas, caso desejem nos presentear, preparamos algumas opções com muito carinho";
  }

  if (purchaseMethodModalTitle) {
    purchaseMethodModalTitle.textContent = "Como desejam presentear?";
  }

  if (purchaseMethodModalDescription) {
    purchaseMethodModalDescription.textContent =
      "Escolham uma das formas disponíveis para este presente.";
  }
}

let settings = null;
let selectedGift = null;
let selectedContribution = null;
let lastGiftCatalogLoadAt = 0;
let cachedGiftCatalog = [];
let currentExternalPurchaseOptions = [];
let currentRSVPHasValidEmail = false;
const { escapeAttribute, getSafeUrl, replaceSafeContent, safeText } =
  SecurityUtils;

function setElementVisibility(element, visible) {
  if (!element) return;
  element.hidden = !visible;
  element.classList.toggle("is-hidden", !visible);
}

const giftsGrid = document.getElementById("giftsGrid");
const giftEmailHint = document.getElementById("giftEmailHint");
const giftsPendingSection = document.getElementById("giftsPendingSection");
const pendingGiftsFloatingButton = document.getElementById(
  "pendingGiftsFloatingButton",
);
const pendingGiftsFloatingText = document.getElementById(
  "pendingGiftsFloatingText",
);
const giftHelpFloatingButton = document.getElementById("giftHelpFloatingButton");
const giftTutorialFloatingButton = document.getElementById(
  "giftTutorialFloatingButton",
);
const giftCatalogDetailsModal = document.getElementById("giftCatalogDetailsModal");
const giftCatalogDetailsContent = document.getElementById("giftCatalogDetailsContent");
const giftTutorialModal = document.getElementById("giftTutorialModal");
const giftTutorialProgressLabel = document.getElementById(
  "giftTutorialProgressLabel",
);
const giftTutorialProgressTrack = giftTutorialModal?.querySelector(
  ".gift-tutorial-progress-track",
);
const giftTutorialProgressBar = document.getElementById(
  "giftTutorialProgressBar",
);
const giftTutorialTitle = document.getElementById("giftTutorialTitle");
const giftTutorialBody = document.getElementById("giftTutorialBody");
const giftTutorialBackButton = document.getElementById(
  "giftTutorialBackButton",
);
const giftTutorialNextButton = document.getElementById(
  "giftTutorialNextButton",
);
const giftTutorialContactButton = document.getElementById(
  "giftTutorialContactButton",
);
const giftsFilterPanel = document.getElementById("giftsFilterPanel");
const giftsFilterToggle = document.getElementById("giftsFilterToggle");
const giftsFilterContent = document.getElementById("giftsFilterContent");
const giftsFilterSummary = document.getElementById("giftsFilterSummary");
const giftsFilterCount = document.getElementById("giftsFilterCount");
const giftAvailabilityFilter = document.getElementById("giftAvailabilityFilter");
const giftCategoryFilter = document.getElementById("giftCategoryFilter");
const giftTypeFilter = document.getElementById("giftTypeFilter");
const giftSortFilter = document.getElementById("giftSortFilter");
const clearGiftFilters = document.getElementById("clearGiftFilters");
const reserveModal = document.getElementById("reserveModal");
const pixModal = document.getElementById("pixModal");
const purchaseMethodModal = document.getElementById("purchaseMethodModal");
const purchaseMethodOptions = document.getElementById("purchaseMethodOptions");
const reserveForm = document.getElementById("reserveForm");
const reservationConfirmationModal = document.getElementById(
  "reservationConfirmationModal",
);
const reservationConfirmationDescription = document.getElementById(
  "reservationConfirmationDescription",
);
const confirmReservationConfirmation = document.getElementById(
  "confirmReservationConfirmation",
);
let pendingReservationData = null;
let giftTutorialCurrentStep = 0;

const toast = document.getElementById("toast");
const cardPaymentButton = document.getElementById("cardPaymentButton");
const cardPaymentBlock = document.getElementById("cardPaymentBlock");
const moneyPaymentSection = document.getElementById("moneyPaymentSection");
const externalPurchaseSection = document.getElementById(
  "externalPurchaseSection",
);
const externalPurchaseOptions = document.getElementById(
  "externalPurchaseOptions",
);
const pixPaymentBlock = document.getElementById("pixPaymentBlock");
const pixInstallmentHint = document.getElementById("pixInstallmentHint");
const paymentModalTitle = document.getElementById("paymentModalTitle");

const paymentModalDescription = document.getElementById(
  "paymentModalDescription",
);
const paymentThanksText = document.getElementById("paymentThanksText");
const confirmPaymentButton = document.getElementById("confirmPaymentButton");
const paymentConfirmationModal = document.getElementById(
  "paymentConfirmationModal",
);
const paymentConfirmationTitle = document.getElementById(
  "paymentConfirmationTitle",
);
const paymentConfirmationDescription = document.getElementById(
  "paymentConfirmationDescription",
);
const confirmPaymentConfirmation = document.getElementById(
  "confirmPaymentConfirmation",
);
let pendingPaymentConfirmation = null;
const cancelReservationModal = document.getElementById("cancelReservationModal");
const cancelReservationTitle = document.getElementById("cancelReservationTitle");
const cancelReservationDescription = document.getElementById(
  "cancelReservationDescription",
);
const confirmCancelReservation = document.getElementById(
  "confirmCancelReservation",
);
let pendingReservationCancellation = null;
const contactCoupleModal = document.getElementById("contactCoupleModal");
const contactCoupleTitle = document.getElementById("contactCoupleTitle");
const contactCoupleDescription = document.getElementById(
  "contactCoupleDescription",
);
const confirmContactCouple = document.getElementById("confirmContactCouple");
let pendingCoupleContact = null;

const paymentModalFooterText = document.getElementById(
  "paymentModalFooterText",
);
const reservationConfirmationQuotaNotice = document.getElementById(
  "reservationConfirmationQuotaNotice",
);
const quotaSelectionSection = document.getElementById("quotaSelectionSection");
const quotaQuantityInput = document.getElementById("quotaQuantityInput");
const quotaAvailabilityText = document.getElementById("quotaAvailabilityText");
const quotaTotalText = document.getElementById("quotaTotalText");
const decreaseQuotaButton = document.getElementById("decreaseQuotaButton");
const increaseQuotaButton = document.getElementById("increaseQuotaButton");
const giftFilters = {
  availability: "all",
  category: "all",
  type: "all",
  sort: "category",
};

document
  .getElementById("closePurchaseMethodModal")
  .addEventListener("click", () => {
    purchaseMethodModal.classList.remove("active");
  });

document
  .getElementById("closeGiftTutorialModal")
  ?.addEventListener("click", closeGiftTutorial);

decreaseQuotaButton?.addEventListener("click", () => {
  quotaQuantityInput.value = Math.max(1, Number(quotaQuantityInput.value || 1) - 1);
  updateQuotaSelectionSummary();
});

increaseQuotaButton?.addEventListener("click", () => {
  quotaQuantityInput.value = Number(quotaQuantityInput.value || 1) + 1;
  updateQuotaSelectionSummary();
});

giftsFilterToggle?.addEventListener("click", () => {
  const expanded = giftsFilterToggle.getAttribute("aria-expanded") === "true";

  giftsFilterToggle.setAttribute("aria-expanded", String(!expanded));
  giftsFilterContent.hidden = expanded;
  giftsFilterPanel?.classList.toggle("active", !expanded);
});

function handleGiftFilterChange() {
  giftFilters.availability = giftAvailabilityFilter?.value || "all";
  giftFilters.category = giftCategoryFilter?.value || "all";
  giftFilters.type = giftTypeFilter?.value || "all";
  giftFilters.sort = giftSortFilter?.value || "category";
  renderGifts(cachedGiftCatalog);
}

[
  giftAvailabilityFilter,
  giftCategoryFilter,
  giftTypeFilter,
  giftSortFilter,
].forEach((filter) => {
  filter?.addEventListener("change", handleGiftFilterChange);
});

clearGiftFilters?.addEventListener("click", () => {
  giftFilters.availability = "all";
  giftFilters.category = "all";
  giftFilters.type = "all";
  giftFilters.sort = "category";

  if (giftAvailabilityFilter) giftAvailabilityFilter.value = "all";
  if (giftCategoryFilter) giftCategoryFilter.value = "all";
  if (giftTypeFilter) giftTypeFilter.value = "all";
  if (giftSortFilter) giftSortFilter.value = "category";

  renderGifts(cachedGiftCatalog);
});

pendingGiftsFloatingButton?.addEventListener(
  "click",
  scrollToPendingGiftsSection,
);

giftHelpFloatingButton?.addEventListener("click", () => {
  openContactCoupleModal(null, null, { mode: "help" });
});

giftTutorialFloatingButton?.addEventListener("click", () => {
  openGiftTutorial();
});

giftTutorialBackButton?.addEventListener("click", () => {
  renderGiftTutorialStep(giftTutorialCurrentStep - 1);
});

giftTutorialNextButton?.addEventListener("click", () => {
  const finalStep = getGiftTutorialSteps().length - 1;

  if (giftTutorialCurrentStep >= finalStep) {
    closeGiftTutorial();
    return;
  }

  renderGiftTutorialStep(giftTutorialCurrentStep + 1);
});

giftTutorialContactButton?.addEventListener("click", () => {
  openContactCoupleModal(null, null, { mode: "help" });
});

/* Toast */
let toastTimeout = null;
let toastSequenceTimers = [];

function clearToastSequence() {
  toastSequenceTimers.forEach((timer) => clearTimeout(timer));
  toastSequenceTimers = [];
}

function displayToast(message, duration = 3000) {
  if (toastTimeout) {
    clearTimeout(toastTimeout);
  }

  toast.textContent = String(message || "").trim();
  toast.classList.add("show");

  toastTimeout = setTimeout(() => {
    toast.classList.remove("show");
    toastTimeout = null;
  }, duration);
}

function showToast(message, duration = 3000) {
  clearToastSequence();
  displayToast(message, duration);
}

function showToastSequence(items, pause = 300) {
  clearToastSequence();

  let delay = 0;

  items.forEach(({ message, duration = 3000 }) => {
    const timer = setTimeout(() => {
      displayToast(message, duration);
    }, delay);

    toastSequenceTimers.push(timer);
    delay += duration + pause;
  });
}

function getEmailSpamHint() {
  return guest?.invite_type === "couple"
    ? "Enviamos um e-mail para vocês. Se ele não aparecer na caixa de entrada, confiram também o Spam ou Lixo eletrônico 💜"
    : "Enviamos um e-mail para você. Se ele não aparecer na caixa de entrada, confira também o Spam ou Lixo eletrônico 💜";
}

function showEmailNotificationToast(message, baseDuration = 3000) {
  if (!currentRSVPHasValidEmail) {
    showToast(message, baseDuration);
    return;
  }

  showToastSequence([
    { duration: baseDuration, message },
    { duration: 5500, message: getEmailSpamHint() },
  ]);
}

/* Settings */
async function loadSettings() {
  const { data, error } = await GuestData.loadSettings();

  if (error) {
    console.error(error);
    return;
  }

  settings = data;
}

/* Gifts */
async function loadGifts() {
  const {
    contributions,
    contributionsError,
    data,
    error,
  } = await GuestData.loadGiftCatalog();

  if (error) {
    console.error(error);
    showToast("Erro ao carregar presentes.");
    return null;
  }

  if (contributionsError) {
    console.error(contributionsError);
    showToast("Presentes carregados, mas as cotas não puderam ser lidas.");
  }

  const gifts =
    GuestAuth.isSecureMode()
      ? data || []
      : withGiftContributionStats(data || [], contributions || []);

  cachedGiftCatalog = gifts;
  renderGifts(gifts);
  lastGiftCatalogLoadAt = Date.now();
  return gifts;
}

function findGiftById(giftId) {
  return cachedGiftCatalog.find((gift) => gift.id === giftId);
}

function findContributionById(gift, contributionId) {
  return (gift?.own_contributions || []).find(
    (contribution) => contribution.id === contributionId,
  );
}

function refreshGiftCatalogIfStale() {
  updateGiftEmailHint();

  if (Date.now() - lastGiftCatalogLoadAt < 5000) {
    return;
  }

  lastGiftCatalogLoadAt = Date.now();
  loadGifts();
}

function getGiftEmailHintStorageKey() {
  return `gift_email_hint_dismissed:${guest?.id || "guest"}`;
}

function wasGiftEmailHintDismissed() {
  try {
    return localStorage.getItem(getGiftEmailHintStorageKey()) === "true";
  } catch (error) {
    console.warn("Não foi possível ler a preferência da dica de e-mail.", error);
    return false;
  }
}

function hideGiftEmailHint() {
  if (!giftEmailHint) {
    return;
  }

  giftEmailHint.replaceChildren();
  giftEmailHint.hidden = true;
  giftEmailHint.classList.remove("active");
  syncPendingGiftsFloatingPosition();
}

function dismissGiftEmailHint() {
  try {
    localStorage.setItem(getGiftEmailHintStorageKey(), "true");
  } catch (error) {
    console.warn(
      "Não foi possível salvar a preferência da dica de e-mail.",
      error,
    );
  }

  hideGiftEmailHint();
}

function hasValidRSVPEmail(email) {
  if (!email || typeof email !== "string") {
    return false;
  }

  const input = document.createElement("input");
  input.type = "email";
  input.required = true;
  input.value = email.trim();
  return input.checkValidity();
}

function showGiftEmailHint() {
  if (!giftEmailHint) {
    return;
  }

  const message = document.createElement("p");
  message.textContent =
    guest?.invite_type === "couple"
      ? "Informem um e-mail no RSVP para receber confirmações, novidades sobre os presentes e outros avisos! 💜"
      : "Informe seu e-mail no RSVP para receber confirmações, novidades sobre os presentes e outros avisos! 💜";

  const actions = document.createElement("div");
  actions.className = "gift-email-hint-actions";

  const rsvpLink = document.createElement("a");
  rsvpLink.className = "gift-button";
  rsvpLink.href = "./rsvp.html";
  rsvpLink.textContent = "Responder RSVP";

  const dismissButton = document.createElement("button");
  dismissButton.type = "button";
  dismissButton.className = "gift-email-hint-close";
  dismissButton.setAttribute("aria-label", "Dispensar dica de e-mail");
  dismissButton.textContent = "×";
  dismissButton.addEventListener("click", dismissGiftEmailHint);

  actions.append(rsvpLink, dismissButton);
  giftEmailHint.replaceChildren(message, actions);
  giftEmailHint.hidden = false;
  giftEmailHint.classList.add("active");
  requestAnimationFrame(syncPendingGiftsFloatingPosition);
}

async function updateGiftEmailHint() {
  if (!guest?.id) {
    hideGiftEmailHint();
    return;
  }

  const { data, error } = await GuestData.loadRSVP(guest.id);

  if (error) {
    console.error(error);
    currentRSVPHasValidEmail = false;
    hideGiftEmailHint();
    return;
  }

  currentRSVPHasValidEmail = hasValidRSVPEmail(data?.email);

  if (!giftEmailHint || currentRSVPHasValidEmail || wasGiftEmailHintDismissed()) {
    hideGiftEmailHint();
    return;
  }

  showGiftEmailHint();
}

window.addEventListener("focus", refreshGiftCatalogIfStale);
window.addEventListener("resize", syncPendingGiftsFloatingPosition);
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") {
    refreshGiftCatalogIfStale();
  }
});

function withGiftContributionStats(gifts, contributions) {
  const contributionsByGift = contributions.reduce((groups, contribution) => {
    groups[contribution.gift_id] = groups[contribution.gift_id] || [];
    groups[contribution.gift_id].push(contribution);

    return groups;
  }, {});

  return gifts.map((gift) => {
    const giftContributions = contributionsByGift[gift.id] || [];
    const reservedCount = giftContributions.reduce(
      (total, contribution) => total + Number(contribution.quota_quantity || 0),
      0,
    );
    const confirmedCount = giftContributions
      .filter((contribution) => contribution.payment_status === "Confirmado")
      .reduce(
        (total, contribution) =>
          total + Number(contribution.quota_quantity || 0),
        0,
      );

    return {
      ...gift,
      contributions: giftContributions,
      own_contributions: giftContributions.filter(
        (contribution) => contribution.guest_id === guest.id,
      ),
      quota_reserved_count: reservedCount,
      quota_confirmed_count: confirmedCount,
    };
  });
}

function getSelectedPurchaseMethodLabel(gift) {
  const method = gift.selected_purchase_method;

  if (method === "pix") {
    return "PIX";
  }

  if (method === "card") {
    return "Cartão de Crédito";
  }

  if (method === "online") {
    return "Compra Online";
  }

  if (method === "physical") {
    return "Loja Física";
  }

  return "";
}

function getSelectedPurchaseMethodDetailsActionLabel(gift) {
  const method = gift.selected_purchase_method;

  if (method === "pix") {
    return "Ver PIX";
  }

  if (method === "card") {
    return "Ver cartão";
  }

  if (method === "online" || method === "physical") {
    return "Ver lojas";
  }

  return "Ver opções";
}

function getPurchaseMode(gift) {
  return gift.purchase_mode || "money";
}

function hasGiftPrice(gift) {
  return Number(gift.price || 0) > 0;
}

function canUseMoneyPayment(gift) {
  const mode = getPurchaseMode(gift);

  return (mode === "money" || mode === "hybrid") && hasGiftPrice(gift);
}

function canUseCardPayment(gift) {
  return canUseMoneyPayment(gift) && Boolean(gift.card_payment_url);
}

function canUseExternalPurchase(gift) {
  const mode = getPurchaseMode(gift);

  return mode === "external" || mode === "hybrid";
}

function hasExternalOptions(gift) {
  return (
    Array.isArray(gift.external_purchase_options) &&
    gift.external_purchase_options.length > 0
  );
}

function isCombinedExternalGift(gift) {
  return (
    !isQuotaGift(gift) &&
    getPurchaseMode(gift) === "external" &&
    !hasGiftPrice(gift) &&
    !hasExternalOptions(gift)
  );
}

function isQuotaGift(gift) {
  return gift.gift_type === "quota";
}

function getQuotaValue(gift) {
  const quotaValue = Number(gift.quota_value || 0);

  if (quotaValue > 0) {
    return quotaValue;
  }

  const quotaCount = Number(gift.quota_count || 0);
  const price = Number(gift.price || 0);

  return quotaCount > 0 ? price / quotaCount : 0;
}

function getAvailableQuotaCount(gift) {
  return Math.max(
    0,
    Number(gift.quota_count || 0) - Number(gift.quota_reserved_count || 0),
  );
}

function isGiftAvailableForGuest(gift) {
  if (isQuotaGift(gift)) {
    return getAvailableQuotaCount(gift) > 0;
  }

  return gift.status === "Disponível";
}

function isGiftReservedOrBoughtByCurrentGuest(gift) {
  if (isQuotaGift(gift)) {
    return Boolean(gift.own_contributions?.length);
  }

  return gift.reserved_guest_id === guest.id;
}

function getGiftComparableValue(gift) {
  const value = isQuotaGift(gift) ? getQuotaValue(gift) : Number(gift.price || 0);

  return value > 0 ? value : null;
}

function normalizeGiftCategory(gift) {
  return gift.category || "Outros";
}

function getFilteredGifts(gifts) {
  const filtered = gifts.filter((gift) => {
    if (
      giftFilters.availability === "available" &&
      !isGiftAvailableForGuest(gift)
    ) {
      return false;
    }

    if (
      giftFilters.availability === "reserved" &&
      isGiftAvailableForGuest(gift)
    ) {
      return false;
    }

    if (
      giftFilters.availability === "mine" &&
      !isGiftReservedOrBoughtByCurrentGuest(gift)
    ) {
      return false;
    }

    if (
      giftFilters.category !== "all" &&
      normalizeGiftCategory(gift) !== giftFilters.category
    ) {
      return false;
    }

    if (
      giftFilters.type !== "all" &&
      (isQuotaGift(gift) ? "quota" : "single") !== giftFilters.type
    ) {
      return false;
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    if (giftFilters.sort === "price_asc") {
      const aValue = getGiftComparableValue(a);
      const bValue = getGiftComparableValue(b);

      if (aValue === null && bValue === null) {
        return (a.name || "").localeCompare(b.name || "", "pt-BR");
      }

      if (aValue === null) return 1;
      if (bValue === null) return -1;

      return aValue - bValue;
    }

    if (giftFilters.sort === "price_desc") {
      const aValue = getGiftComparableValue(a);
      const bValue = getGiftComparableValue(b);

      if (aValue === null && bValue === null) {
        return (a.name || "").localeCompare(b.name || "", "pt-BR");
      }

      if (aValue === null) return 1;
      if (bValue === null) return -1;

      return bValue - aValue;
    }

    if (giftFilters.sort === "name_asc") {
      return (a.name || "").localeCompare(b.name || "", "pt-BR");
    }

    const categoryComparison = normalizeGiftCategory(a).localeCompare(
      normalizeGiftCategory(b),
      "pt-BR",
    );

    return categoryComparison || (a.name || "").localeCompare(b.name || "", "pt-BR");
  });
}

function updateGiftCategoryFilterOptions(gifts) {
  if (!giftCategoryFilter) {
    return;
  }

  const categories = [...new Set(gifts.map(normalizeGiftCategory))].sort(
    (a, b) => a.localeCompare(b, "pt-BR"),
  );
  const currentValue = giftCategoryFilter.value || "all";

  giftCategoryFilter.replaceChildren();

  const allOption = document.createElement("option");
  allOption.value = "all";
  allOption.textContent = "Todas as categorias";
  giftCategoryFilter.appendChild(allOption);

  categories.forEach((category) => {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    giftCategoryFilter.appendChild(option);
  });

  giftCategoryFilter.value = categories.includes(currentValue)
    ? currentValue
    : "all";
  giftFilters.category = giftCategoryFilter.value;
}

function getGiftFilterSummary() {
  const labels = [];

  if (giftFilters.availability === "available") {
    labels.push("Disponíveis");
  } else if (giftFilters.availability === "mine") {
    labels.push("Reservados/comprados por mim");
  } else if (giftFilters.availability === "reserved") {
    labels.push("Reservados/comprados");
  }

  if (giftFilters.category !== "all") {
    labels.push(giftFilters.category);
  }

  if (giftFilters.type === "single") {
    labels.push("Individuais");
  } else if (giftFilters.type === "quota") {
    labels.push("Cotas");
  }

  if (giftFilters.sort === "price_asc") {
    labels.push("Menor valor");
  } else if (giftFilters.sort === "price_desc") {
    labels.push("Maior valor");
  } else if (giftFilters.sort === "name_asc") {
    labels.push("A-Z");
  }

  return labels.length ? labels.join(" · ") : "Todos os presentes";
}

function updateGiftFilterSummary(total, filteredTotal) {
  if (giftsFilterSummary) {
    giftsFilterSummary.textContent = getGiftFilterSummary();
  }

  if (giftsFilterCount) {
    giftsFilterCount.textContent =
      filteredTotal === total
        ? `${total} ${total === 1 ? "presente" : "presentes"}`
        : `${filteredTotal} de ${total} presentes`;
  }
}

function isQuotaGiftFullyConfirmed(gift) {
  const total = Number(gift.quota_count || 0);

  return total > 0 && Number(gift.quota_confirmed_count || 0) >= total;
}

function getGuestPronoun() {
  return guest.invite_type === "couple" ? "vocês" : "você";
}

function isCoupleInvite() {
  return guest.invite_type === "couple";
}

function getCompletedActionLabel(action) {
  const verb = isCoupleInvite() ? "realizamos" : "realizei";

  return `Já ${verb} ${action}`;
}

function getGiftPaymentModalCopy(method) {
  const isCouple = isCoupleInvite();
  const paymentFooter = isCouple
    ? "Após realizarem o pagamento, nos informem, clicando no botão acima."
    : "Após realizar o pagamento, nos informe, clicando no botão acima.";
  const purchaseFooter = isCouple
    ? "Após realizarem a compra, nos informem, clicando no botão acima."
    : "Após realizar a compra, nos informe, clicando no botão acima.";
  const purchaseButtonLabel = getCompletedActionLabel("a compra");
  const descriptions = {
    pix: isCouple
      ? "Usem o QR-Code ou copiem o código PIX abaixo para realizar o pagamento."
      : "Use o QR-Code ou copie o código PIX abaixo para realizar o pagamento.",
    card: isCouple
      ? "Cliquem no botão abaixo para abrir a página de pagamento com cartão. Parcelamento ou condições do checkout podem alterar o valor."
      : "Clique no botão abaixo para abrir a página de pagamento com cartão. Parcelamento ou condições do checkout podem alterar o valor.",
    online: isCouple
      ? `Selecionem uma das opções, comprem pelo site externo e depois retornem aqui para nos informar, clicando no botão "${purchaseButtonLabel}". Assim, ficamos sabendo.`
      : `Selecione uma das opções, compre pelo site externo e depois retorne aqui para nos informar, clicando no botão "${purchaseButtonLabel}". Assim, ficamos sabendo.`,
    physical: isCouple
      ? `Vejam abaixo as informações das lojas físicas, realizem a compra presencialmente e depois retornem aqui para nos informar, clicando no botão "${purchaseButtonLabel}". Assim, ficamos sabendo.`
      : `Veja abaixo as informações das lojas físicas, realize a compra presencialmente e depois retorne aqui para nos informar, clicando no botão "${purchaseButtonLabel}". Assim, ficamos sabendo.`,
    default: isCouple
      ? "Sigam as instruções abaixo para concluir o presente."
      : "Siga as instruções abaixo para concluir o presente.",
  };

  return {
    description: descriptions[method] || descriptions.default,
    footer: isPurchaseMethod(method)
      ? purchaseFooter
      : paymentFooter,
    thanks: isCouple
      ? "💜 Obrigado por nos presentearem!"
      : "💜 Obrigado por nos presentear!",
  };
}

function isPurchaseMethod(method) {
  return method === "online" || method === "physical";
}

function isGiftPurchase(gift) {
  return isPurchaseMethod(gift?.selected_purchase_method);
}

function getGiftCompletedActionLabel(gift) {
  const isPurchase = isGiftPurchase(gift);

  return getCompletedActionLabel(isPurchase ? "a compra" : "o pagamento");
}

function getGiftPaymentInformedLabel(gift) {
  return isGiftPurchase(gift) ? "Compra informada" : "Pagamento informado";
}

function getOwnBoughtGiftLabel() {
  return `Presente comprado por ${getGuestPronoun()} 💜`;
}

function getOwnQuotaConfirmationLabel(quantity) {
  const quotaText = `${quantity} cota${quantity === 1 ? "" : "s"}`;

  if (guest.invite_type === "couple") {
    return `💜 A contribuição de vocês com ${quotaText} foi confirmada`;
  }

  return `💜 Sua contribuição com ${quotaText} foi confirmada`;
}

function getGiftCardClass(gift) {
  if (!isQuotaGift(gift)) {
    return (gift.status || "").toLowerCase();
  }

  return isQuotaGiftFullyConfirmed(gift) ? "comprado" : "";
}

function formatCurrency(value) {
  return `R$ ${Number(value || 0).toFixed(2)}`;
}

const MERCADO_PAGO_CARD_FEE_RATE = 0.0498;

function formatPaymentCurrency(value) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(Number(value || 0));
}

function calculateCardPaymentTotalCents(giftValue) {
  const baseCents = Math.round(Number(giftValue || 0) * 100);

  if (!Number.isFinite(baseCents) || baseCents <= 0) {
    return 0;
  }

  return Math.round(
    baseCents / (1 - MERCADO_PAGO_CARD_FEE_RATE),
  );
}

function renderPaymentGiftPrice(gift) {
  const giftPrice = renderGiftPrice(gift);

  if (gift.selected_purchase_method !== "card" || !giftPrice) {
    return giftPrice;
  }

  const baseValue = isQuotaGift(gift)
    ? getQuotaValue(gift)
    : Number(gift.price || 0);
  const totalCents = calculateCardPaymentTotalCents(baseValue);
  const quotaLabel = isQuotaGift(gift) ? " por cota" : "";

  return (
    `${formatPaymentCurrency(baseValue)}${quotaLabel} + taxa do cartão ` +
    `(total aprox. ${formatPaymentCurrency(totalCents / 100)})`
  );
}

function renderGiftPrice(gift) {
  if (isQuotaGift(gift)) {
    return `${formatCurrency(getQuotaValue(gift))} por cota`;
  }

  if (canUseExternalPurchase(gift) && !hasGiftPrice(gift) && hasExternalOptions(gift)) {
    return "A consultar na loja";
  }

  return hasGiftPrice(gift) ? formatCurrency(gift.price) : "";
}

function renderGiftTotalPrice(gift) {
  if (isQuotaGift(gift)) {
    return `${formatCurrency(gift.price)} no total`;
  }

  if (canUseExternalPurchase(gift) && !hasGiftPrice(gift) && hasExternalOptions(gift)) {
    return "A consultar na loja";
  }

  return hasGiftPrice(gift) ? formatCurrency(gift.price) : "";
}

function renderCompactQuotaInfo(gift) {
  if (!isQuotaGift(gift)) {
    return "";
  }

  const total = Number(gift.quota_count || 0);
  const reserved = Number(gift.quota_reserved_count || 0);
  const available = getAvailableQuotaCount(gift);
  const percentage = total ? Math.min(100, (reserved / total) * 100) : 0;
  const progressStep = Math.round(percentage / 5);
  const availableText = available === 1 ? "1 cota livre" : `${available} cotas livres`;
  const reservedText = reserved === 1 ? "reservada" : "reservadas";

  return `
    <div class="quota-card-info compact">
      <div class="quota-progress-bar">
        <span class="quota-progress-${progressStep}"></span>
      </div>
      <small>${safeText(availableText)} · ${reserved}/${total} ${reservedText}</small>
    </div>
  `;
}

function renderQuotaInfo(gift) {
  if (!isQuotaGift(gift)) {
    return "";
  }

  const total = Number(gift.quota_count || 0);
  const reserved = Number(gift.quota_reserved_count || 0);
  const confirmed = Number(gift.quota_confirmed_count || 0);
  const available = getAvailableQuotaCount(gift);
  const percentage = total ? Math.min(100, (reserved / total) * 100) : 0;
  const progressStep = Math.round(percentage / 5);
  const reservedText = reserved === 1 ? "cota reservada" : "cotas reservadas";

  return `
    <div class="quota-card-info">
      <div class="quota-progress-label">
        <span>${reserved} de ${total} ${reservedText}</span>
        <strong>${confirmed} ${confirmed === 1 ? "confirmada" : "confirmadas"}</strong>
      </div>
      <div class="quota-progress-bar">
        <span class="quota-progress-${progressStep}"></span>
      </div>
      <small>
        ${
          isQuotaGiftFullyConfirmed(gift)
            ? "Presente comprado 💜"
            : `${
                available === 1
                  ? `${available} disponível`
                  : `${available} disponíveis`
              } · ${formatCurrency(getQuotaValue(gift))} por cota`
        }
      </small>
    </div>
  `;
}

function renderOwnQuotaContributions(gift) {
  if (!isQuotaGift(gift) || !gift.own_contributions?.length) {
    return "";
  }

  return gift.own_contributions
    .map((contribution) => {
      const isInformed = contribution.payment_status === "Informado";
      const isConfirmed = contribution.payment_status === "Confirmado";
      const quantity = Number(contribution.quota_quantity || 0);

      return `
        <div class="gift-status own-reservation gift-status-bottom ${isConfirmed ? "confirmed" : ""}">
          ${
            isConfirmed
              ? getOwnQuotaConfirmationLabel(quantity)
              : `${guest.invite_type === "couple" ? "Vocês reservaram" : "Você reservou"} ${quantity} cota${quantity === 1 ? "" : "s"}`
          }
        </div>

        ${
          isConfirmed
            ? renderContactCoupleButton(gift, contribution, { fullRow: true })
            : isInformed
            ? `
              <div class="payment-informed">
                <strong>💜 Pagamento informado</strong>
                <span>Aguardando confirmação dos noivos</span>
              </div>
              ${renderContactCoupleButton(gift, contribution, { fullRow: true })}
            `
            : `
              <button
                class="gift-button payment-button payment-confirm-button"
                data-gift-action="confirm-contribution-payment"
                data-gift-id="${escapeAttribute(gift.id)}"
                data-contribution-id="${escapeAttribute(contribution.id)}"
              >
                ${getCompletedActionLabel("o pagamento")}
              </button>

              <button
                class="gift-button secondary payment-button"
                data-gift-action="open-contribution-pix"
                data-gift-id="${escapeAttribute(gift.id)}"
                data-contribution-id="${escapeAttribute(contribution.id)}"
              >
                Ver PIX
              </button>
              ${renderCancelReservationButton(gift, contribution, { fullRow: true })}
            `
        }
      `;
    })
    .join("");
}

function isGiftPendingGuestAction(gift) {
  return (
    gift.reserved_guest_id === guest.id &&
    gift.status === "Reservado" &&
    gift.payment_status !== "Informado" &&
    gift.payment_status !== "Confirmado"
  );
}

function canCancelGiftReservation(gift) {
  return (
    gift.reserved_guest_id === guest.id &&
    gift.status === "Reservado" &&
    (gift.payment_status || "Pendente") === "Pendente"
  );
}

function shouldContactCoupleForGift(gift) {
  return (
    gift.reserved_guest_id === guest.id &&
    (gift.payment_status === "Informado" ||
      gift.payment_status === "Confirmado" ||
      gift.status === "Comprado")
  );
}

function isContributionPendingGuestAction(contribution) {
  return (
    contribution.payment_status !== "Informado" &&
    contribution.payment_status !== "Confirmado"
  );
}

function canCancelGiftContribution(contribution) {
  return (contribution?.payment_status || "Pendente") === "Pendente";
}

function shouldContactCoupleForContribution(contribution) {
  return (
    contribution?.payment_status === "Informado" ||
    contribution?.payment_status === "Confirmado"
  );
}

function hasOwnConfirmedQuotaContribution(gift) {
  return Boolean(
    gift.own_contributions?.some(
      (contribution) => contribution.payment_status === "Confirmado",
    ),
  );
}

function getPendingGiftItems(gifts) {
  return gifts.flatMap((gift) => {
    if (isQuotaGift(gift)) {
      return (gift.own_contributions || [])
        .filter(isContributionPendingGuestAction)
        .map((contribution) => ({
          type: "quota",
          gift,
          contribution,
        }));
    }

    if (!isGiftPendingGuestAction(gift)) {
      return [];
    }

    return [
      {
        type: "single",
        gift,
      },
    ];
  });
}

function getPendingGiftStatusText(item) {
  if (item.type === "quota") {
    const quantity = Number(item.contribution.quota_quantity || 0);
    const quotaText = `${quantity} cota${quantity === 1 ? "" : "s"}`;

    return `${quotaText} reservada${quantity === 1 ? "" : "s"} · pagamento pendente`;
  }

  if (!item.gift.selected_purchase_method) {
    return "Forma de presentear pendente";
  }

  return `${getSelectedPurchaseMethodLabel(item.gift)} · confirmação pendente`;
}

function renderPendingGiftActions(item) {
  if (item.type === "quota") {
    return `
      <div class="pending-gift-actions">
        <button
          type="button"
          class="gift-button payment-confirm-button"
          data-gift-action="confirm-contribution-payment"
          data-gift-id="${escapeAttribute(item.gift.id)}"
          data-contribution-id="${escapeAttribute(item.contribution.id)}"
        >
          ${getCompletedActionLabel("o pagamento")}
        </button>

        <button
          type="button"
          class="gift-button secondary full-row"
          data-gift-action="open-contribution-pix"
          data-gift-id="${escapeAttribute(item.gift.id)}"
          data-contribution-id="${escapeAttribute(item.contribution.id)}"
        >
          Ver PIX
        </button>
      </div>
    `;
  }

  if (!item.gift.selected_purchase_method) {
    return `
      <div class="pending-gift-actions">
        <button
          type="button"
          class="gift-button full-row"
          data-gift-action="open-purchase-method"
          data-gift-id="${escapeAttribute(item.gift.id)}"
        >
          Escolher forma de presentear
        </button>
      </div>
    `;
  }

  return `
    <div class="pending-gift-actions">
      <button
        type="button"
        class="gift-button payment-confirm-button"
        data-gift-action="confirm-gift-payment"
        data-gift-id="${escapeAttribute(item.gift.id)}"
      >
        ${getGiftCompletedActionLabel(item.gift)}
      </button>

      <button
        type="button"
        class="gift-button secondary"
        data-gift-action="open-purchase-method"
        data-gift-id="${escapeAttribute(item.gift.id)}"
      >
        Formas
      </button>

      <button
        type="button"
        class="gift-button secondary"
        data-gift-action="open-gift-details"
        data-gift-id="${escapeAttribute(item.gift.id)}"
      >
        ${getSelectedPurchaseMethodDetailsActionLabel(item.gift)}
      </button>
    </div>
  `;
}

function renderFloatingReservationAction({
  gift,
  contribution = null,
  action,
  label,
  icon,
}) {
  const contributionAttribute = contribution
    ? ` data-contribution-id="${escapeAttribute(contribution.id)}"`
    : "";

  return `
    <button
      type="button"
      class="gift-card-floating-action ${escapeAttribute(action)}"
      data-gift-action="${escapeAttribute(action)}"
      data-gift-id="${escapeAttribute(gift.id)}"
      ${contributionAttribute}
    >
      <span aria-hidden="true">${icon}</span>
      ${safeText(label)}
    </button>
  `;
}

function renderGiftCardFloatingAction(gift) {
  if (isQuotaGift(gift)) {
    const pendingContribution = gift.own_contributions?.find(
      canCancelGiftContribution,
    );

    if (pendingContribution) {
      return renderFloatingReservationAction({
        gift,
        contribution: pendingContribution,
        action: "cancel-reservation",
        label: "Cancelar",
        icon: "×",
      });
    }

    const contactableContribution = gift.own_contributions?.find(
      shouldContactCoupleForContribution,
    );

    if (contactableContribution) {
      return renderFloatingReservationAction({
        gift,
        contribution: contactableContribution,
        action: "contact-couple",
        label: "Falar",
        icon: "💬",
      });
    }

    return "";
  }

  if (canCancelGiftReservation(gift)) {
    return renderFloatingReservationAction({
      gift,
      action: "cancel-reservation",
      label: "Cancelar",
      icon: "×",
    });
  }

  if (shouldContactCoupleForGift(gift)) {
    return renderFloatingReservationAction({
      gift,
      action: "contact-couple",
      label: "Falar",
      icon: "💬",
    });
  }

  return "";
}

function renderPendingGiftFloatingAction(item) {
  if (item.type === "quota") {
    if (!canCancelGiftContribution(item.contribution)) {
      return "";
    }

    return renderFloatingReservationAction({
      gift: item.gift,
      contribution: item.contribution,
      action: "cancel-reservation",
      label: "Cancelar",
      icon: "×",
    });
  }

  return canCancelGiftReservation(item.gift)
    ? renderFloatingReservationAction({
        gift: item.gift,
        action: "cancel-reservation",
        label: "Cancelar",
        icon: "×",
      })
    : "";
}

function renderPendingGifts(gifts) {
  if (!giftsPendingSection) {
    return;
  }

  const pendingItems = getPendingGiftItems(gifts);
  updatePendingGiftsFloatingButton(pendingItems.length);

  if (!pendingItems.length) {
    giftsPendingSection.replaceChildren();
    giftsPendingSection.classList.remove("active");
    return;
  }

  giftsPendingSection.classList.add("active");
  replaceSafeContent(giftsPendingSection, `
    <div class="gifts-pending-header">
      <div>
        <span class="gifts-pending-kicker">Pendências</span>
        <h2>Presentes para concluir</h2>
      </div>

      <strong>
        ${pendingItems.length} ${pendingItems.length === 1 ? "item" : "itens"}
      </strong>
    </div>

    <div class="pending-gifts-grid">
      ${pendingItems
        .map(
          (item) => `
            <div
              class="pending-gift-card ${
                item.type === "single" && !item.gift.selected_purchase_method
                  ? "pending-gift-card--choose-method"
                  : ""
              }"
              data-gift-card-details-id="${escapeAttribute(item.gift.id)}"
              role="button"
              tabindex="0"
              aria-label="Ver detalhes de ${escapeAttribute(item.gift.name || "presente")}"
            >
              ${renderPendingGiftFloatingAction(item)}

              <div class="pending-gift-content">
                <span>
                  ${item.type === "quota" ? "Presente por cotas" : "Presente individual"}
                </span>

                <h3>
                  ${safeText(item.gift.name)}
                </h3>

                <p>
                  ${safeText(getPendingGiftStatusText(item))}
                </p>
              </div>

              ${renderPendingGiftActions(item)}
            </div>
          `,
        )
        .join("")}
    </div>
  `);
}

function updatePendingGiftsFloatingButton(pendingCount) {
  if (!pendingGiftsFloatingButton || !pendingGiftsFloatingText) {
    return;
  }

  const hasPendingItems = pendingCount > 0;

  pendingGiftsFloatingButton.hidden = !hasPendingItems;
  pendingGiftsFloatingButton.classList.toggle("active", hasPendingItems);

  if (!hasPendingItems) {
    syncPendingGiftsFloatingPosition();
    return;
  }

  const label =
    pendingCount === 1
      ? "1 ação pendente"
      : `${pendingCount} ações pendentes`;

  pendingGiftsFloatingText.textContent = label;
  pendingGiftsFloatingButton.setAttribute(
    "aria-label",
    `Ir para ${label} em presentes`,
  );
  syncPendingGiftsFloatingPosition();
}

function scrollToPendingGiftsSection() {
  if (!giftsPendingSection || !giftsPendingSection.classList.contains("active")) {
    return;
  }

  const navbarOffset =
    document.querySelector(".navbar")?.getBoundingClientRect().height || 0;
  const targetTop =
    giftsPendingSection.getBoundingClientRect().top +
    window.scrollY -
    navbarOffset -
    18;

  window.scrollTo({
    top: Math.max(0, targetTop),
    behavior: "smooth",
  });
}

function syncPendingGiftsFloatingPosition() {
  if (
    !pendingGiftsFloatingButton &&
    !giftHelpFloatingButton &&
    !giftTutorialFloatingButton
  ) {
    return;
  }

  const shouldFloatAboveEmailHint =
    giftEmailHint &&
    !giftEmailHint.hidden &&
    giftEmailHint.classList.contains("active");

  pendingGiftsFloatingButton?.classList.toggle(
    "above-email-hint",
    Boolean(shouldFloatAboveEmailHint),
  );
  giftHelpFloatingButton?.classList.toggle(
    "above-email-hint",
    Boolean(shouldFloatAboveEmailHint),
  );
  giftTutorialFloatingButton?.classList.toggle(
    "above-email-hint",
    Boolean(shouldFloatAboveEmailHint),
  );

  let baseOffset = window.matchMedia("(max-width: 768px)").matches
    ? 14
    : 22;

  if (shouldFloatAboveEmailHint) {
    const hintStyle = window.getComputedStyle(giftEmailHint);
    const hintBottom = Number.parseFloat(hintStyle.bottom) || 0;
    baseOffset = hintBottom + giftEmailHint.offsetHeight + 12;
  }

  const hasHelpFloatingButton =
    giftHelpFloatingButton?.classList.contains("active");
  const hasTutorialFloatingButton =
    giftTutorialFloatingButton?.classList.contains("active");
  const helpOffset = hasHelpFloatingButton
    ? giftHelpFloatingButton.offsetHeight + 10
    : 0;
  const tutorialOffset = hasTutorialFloatingButton
    ? giftTutorialFloatingButton.offsetHeight + 10
    : 0;
  const pendingOffset = baseOffset + helpOffset + tutorialOffset;

  pendingGiftsFloatingButton?.style.setProperty(
    "--pending-gifts-floating-bottom",
    `${Math.ceil(pendingOffset)}px`,
  );
  giftHelpFloatingButton?.style.setProperty(
    "--gift-help-floating-bottom",
    `${Math.ceil(baseOffset)}px`,
  );
  giftTutorialFloatingButton?.style.setProperty(
    "--gift-tutorial-floating-bottom",
    `${Math.ceil(baseOffset + helpOffset)}px`,
  );
}

function canCurrentGuestContributeToQuotaGift(gift) {
  return (
    isQuotaGift(gift) &&
    getAvailableQuotaCount(gift) > 0 &&
    !gift.own_contributions?.length
  );
}

function getGiftPaymentMethodOptions(gift) {
  const options = [];

  if (isQuotaGift(gift) || canUseMoneyPayment(gift)) {
    options.push({
      label: isQuotaGift(gift) ? "PIX para cotas" : "PIX",
      modifier: "pix",
    });
  }

  if (!isQuotaGift(gift) && canUseCardPayment(gift)) {
    options.push({
      label: "Cartão de crédito",
      modifier: "card",
    });
  }

  if (!isQuotaGift(gift) && canUseExternalPurchase(gift)) {
    options.push({
      label: "Compra externa",
      modifier: "external",
    });
  }

  return options;
}

function renderGiftPaymentMethodIconSvg(modifier) {
  const icons = {
    pix: `
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <rect x="9.05" y="2.95" width="5.9" height="5.9" rx="1.6" transform="rotate(45 12 5.9)" />
        <rect x="15.15" y="9.05" width="5.9" height="5.9" rx="1.6" transform="rotate(45 18.1 12)" />
        <rect x="9.05" y="15.15" width="5.9" height="5.9" rx="1.6" transform="rotate(45 12 18.1)" />
        <rect x="2.95" y="9.05" width="5.9" height="5.9" rx="1.6" transform="rotate(45 5.9 12)" />
        <rect x="9.8" y="9.8" width="4.4" height="4.4" rx="1.2" transform="rotate(45 12 12)" />
      </svg>
    `,
    card: `
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <rect x="3.5" y="6.25" width="17" height="11.5" rx="2.6" />
        <path d="M3.5 10h17" />
        <path d="M7 14.65h3.6" />
        <path d="M13.2 14.65h2.4" />
      </svg>
    `,
    external: `
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M6.4 9.2h11.2l-.7 9.3a2 2 0 0 1-2 1.85H9.1a2 2 0 0 1-2-1.85L6.4 9.2Z" />
        <path d="M9 9.2V7.4a3 3 0 0 1 6 0v1.8" />
        <path d="M9.4 13.1h5.2" />
      </svg>
    `,
  };

  return icons[modifier] || "";
}

function renderGiftPaymentMethodIndicators(gift) {
  const options = getGiftPaymentMethodOptions(gift);

  if (!options.length) {
    return "";
  }

  return `
    <div class="gift-payment-methods" aria-label="Formas disponíveis para presentear">
      ${options
        .map(
          (option) => `
            <span
              class="gift-payment-method-icon ${escapeAttribute(option.modifier)}"
              role="img"
              title="${escapeAttribute(option.label)}"
              aria-label="${escapeAttribute(option.label)}"
            >
              ${renderGiftPaymentMethodIconSvg(option.modifier)}
            </span>
          `,
        )
        .join("")}
    </div>
  `;
}

function getGiftCardStatusLabel(gift) {
  if (isQuotaGift(gift)) {
    if (isQuotaGiftFullyConfirmed(gift)) {
      return "Comprado";
    }

    if (hasOwnConfirmedQuotaContribution(gift)) {
      return `Comprado por ${getGuestPronoun()}`;
    }

    if (gift.own_contributions?.length) {
      return `Reservado por ${getGuestPronoun()}`;
    }

    return getAvailableQuotaCount(gift) > 0 ? "Cotas disponíveis" : "Cotas reservadas";
  }

  if (gift.status === "Reservado" && gift.reserved_guest_id === guest.id) {
    if (gift.payment_status === "Informado") {
      return "Informado";
    }

    return `Reservado por ${getGuestPronoun()}`;
  }

  return gift.status || "Disponível";
}

function getGiftCardStatusClass(status) {
  return String(status || "disponivel")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function getOwnGiftCardBadge(gift) {
  if (isQuotaGift(gift)) {
    const ownContributions = gift.own_contributions || [];

    if (ownContributions.some((contribution) => contribution.payment_status === "Confirmado")) {
      return {
        icon: "✓",
        label: `Cota comprada por ${getGuestPronoun()}`,
        type: "confirmed",
      };
    }

    if (ownContributions.some((contribution) => contribution.payment_status === "Informado")) {
      return {
        icon: "…",
        label: "Aguardando confirmação dos noivos",
        type: "waiting",
      };
    }

    if (ownContributions.some(isContributionPendingGuestAction)) {
      return {
        icon: "!",
        label: `Ação pendente para ${getGuestPronoun()}`,
        type: "pending",
      };
    }

    return null;
  }

  if (gift.reserved_guest_id !== guest.id) {
    return null;
  }

  if (gift.payment_status === "Confirmado" || gift.status === "Comprado") {
    return {
      icon: "✓",
      label: `Presente comprado por ${getGuestPronoun()}`,
      type: "confirmed",
    };
  }

  if (gift.payment_status === "Informado") {
    return {
      icon: "…",
      label: "Aguardando confirmação dos noivos",
      type: "waiting",
    };
  }

  if (gift.status === "Reservado") {
    return {
      icon: "!",
      label: `Ação pendente para ${getGuestPronoun()}`,
      type: "pending",
    };
  }

  return null;
}

function renderOwnGiftCardBadge(gift) {
  const badge = getOwnGiftCardBadge(gift);

  if (!badge) {
    return "";
  }

  return `
    <span
      class="gift-card-owner-badge ${escapeAttribute(badge.type)}"
      title="${escapeAttribute(badge.label)}"
      aria-label="${escapeAttribute(badge.label)}"
      role="img"
    >
      ${safeText(badge.icon)}
    </span>
  `;
}

function renderGiftCardStatus(gift) {
  const status = getGiftCardStatusLabel(gift);
  const statusClass = getGiftCardStatusClass(status);

  return `
    <span class="gift-card-status ${escapeAttribute(statusClass)}">
      ${safeText(status)}
    </span>
  `;
}

function renderGiftCatalogDetailsButton(gift) {
  return `
    <button
      type="button"
      class="gift-card-details-button"
      data-gift-action="open-catalog-details"
      data-gift-id="${escapeAttribute(gift.id)}"
    >
      Detalhes
    </button>
  `;
}

function renderSelectedPurchaseMethodDetailsButton(gift) {
  return `
    <button
      type="button"
      class="gift-card-details-button"
      data-gift-action="open-gift-details"
      data-gift-id="${escapeAttribute(gift.id)}"
    >
      ${safeText(getSelectedPurchaseMethodDetailsActionLabel(gift))}
    </button>
  `;
}

function renderCancelReservationButton(gift, contribution = null, options = {}) {
  const label = contribution ? "Cancelar cota" : "Cancelar reserva";
  const fullRowClass = options.fullRow ? " full-row" : "";
  const contributionAttribute = contribution
    ? ` data-contribution-id="${escapeAttribute(contribution.id)}"`
    : "";

  return `
    <button
      type="button"
      class="gift-button secondary danger${fullRowClass}"
      data-gift-action="cancel-reservation"
      data-gift-id="${escapeAttribute(gift.id)}"
      ${contributionAttribute}
    >
      ${label}
    </button>
  `;
}

function renderContactCoupleButton(gift, contribution = null, options = {}) {
  const fullRowClass = options.fullRow ? " full-row" : "";
  const contributionAttribute = contribution
    ? ` data-contribution-id="${escapeAttribute(contribution.id)}"`
    : "";

  return `
    <button
      type="button"
      class="gift-button secondary${fullRowClass}"
      data-gift-action="contact-couple"
      data-gift-id="${escapeAttribute(gift.id)}"
      ${contributionAttribute}
    >
      Falar com os noivos
    </button>
  `;
}

function renderCompactQuotaActions(gift, options = {}) {
  const includeDetails = options.includeDetails !== false;
  const includeReservationManagement =
    options.includeReservationManagement === true;

  if (!isQuotaGift(gift)) {
    return "";
  }

  const contribution = gift.own_contributions?.find(isContributionPendingGuestAction);

  if (contribution) {
    return `
      <button
        class="gift-button payment-button payment-confirm-button"
        data-gift-action="confirm-contribution-payment"
        data-gift-id="${escapeAttribute(gift.id)}"
        data-contribution-id="${escapeAttribute(contribution.id)}"
      >
        ${getCompletedActionLabel("o pagamento")}
      </button>

      <button
        class="gift-button secondary payment-button"
        data-gift-action="open-contribution-pix"
        data-gift-id="${escapeAttribute(gift.id)}"
        data-contribution-id="${escapeAttribute(contribution.id)}"
      >
        Ver PIX
      </button>
      ${includeReservationManagement && canCancelGiftContribution(contribution)
        ? renderCancelReservationButton(gift, contribution, { fullRow: true })
        : ""}
      ${includeDetails ? renderGiftCatalogDetailsButton(gift) : ""}
    `;
  }

  if (gift.own_contributions?.length) {
    const contactableContribution = gift.own_contributions.find(
      shouldContactCoupleForContribution,
    );

    return `
      ${
        contactableContribution
        && includeReservationManagement
          ? renderContactCoupleButton(gift, contactableContribution, { fullRow: true })
          : ""
      }
      ${includeDetails ? renderGiftCatalogDetailsButton(gift) : ""}
    `;
  }

  if (canCurrentGuestContributeToQuotaGift(gift)) {
    return `
      <button
        class="gift-button"
        data-gift-action="reserve"
        data-gift-id="${escapeAttribute(gift.id)}"
      >
        Contribuir
      </button>
      ${includeDetails ? renderGiftCatalogDetailsButton(gift) : ""}
    `;
  }

  return isQuotaGiftFullyConfirmed(gift)
    ? includeDetails ? renderGiftCatalogDetailsButton(gift) : ""
    : `
      <button class="gift-button disabled quota-unavailable-button" disabled>
        Indisponível
      </button>
      ${includeDetails ? renderGiftCatalogDetailsButton(gift) : ""}
    `;
}

function renderCompactSingleGiftActions(gift, options = {}) {
  const includeDetails = options.includeDetails !== false;
  const includeReservationManagement =
    options.includeReservationManagement === true;
  const isReservedByCurrentGuest = gift.reserved_guest_id === guest.id;

  if (gift.status === "Disponível") {
    return `
      <button
        class="gift-button"
        data-gift-action="reserve"
        data-gift-id="${escapeAttribute(gift.id)}"
      >
        Presentear
      </button>
      ${includeDetails ? renderGiftCatalogDetailsButton(gift) : ""}
    `;
  }

  if (gift.status === "Reservado" && isReservedByCurrentGuest) {
    if (gift.payment_status === "Informado") {
      return `
        ${
          includeReservationManagement
            ? renderContactCoupleButton(gift, null, { fullRow: true })
            : ""
        }
        ${includeDetails ? renderGiftCatalogDetailsButton(gift) : ""}
      `;
    }

    return `
      ${
        gift.selected_purchase_method
          ? `
            <button
              class="gift-button payment-button payment-confirm-button"
              data-gift-action="confirm-gift-payment"
              data-gift-id="${escapeAttribute(gift.id)}"
            >
              ${getGiftCompletedActionLabel(gift)}
            </button>
          `
          : ""
      }

      <button
        class="gift-button secondary payment-button"
        data-gift-action="open-purchase-method"
        data-gift-id="${escapeAttribute(gift.id)}"
      >
        Formas
      </button>
      ${
        includeReservationManagement && gift.selected_purchase_method
          ? renderSelectedPurchaseMethodDetailsButton(gift)
          : ""
      }
      ${includeReservationManagement && canCancelGiftReservation(gift)
        ? renderCancelReservationButton(gift, null, { fullRow: true })
        : ""}
      ${
        includeDetails
          ? gift.selected_purchase_method
            ? renderSelectedPurchaseMethodDetailsButton(gift)
            : renderGiftCatalogDetailsButton(gift)
          : ""
      }
    `;
  }

  if (shouldContactCoupleForGift(gift)) {
    return `
      ${
        includeReservationManagement
          ? renderContactCoupleButton(gift, null, { fullRow: true })
          : ""
      }
      ${includeDetails ? renderGiftCatalogDetailsButton(gift) : ""}
    `;
  }

  return includeDetails ? renderGiftCatalogDetailsButton(gift) : "";
}

function renderGiftCards(gifts) {
  return gifts
    .map((gift) => {
      const giftPrice = renderGiftPrice(gift);
      const isCombinedGift = isCombinedExternalGift(gift);
      const safeImageUrl = gift.image_url?.trim()
        ? getSafeUrl(gift.image_url)
        : "";

      return `
        <div
          class="gift-card ${getGiftCardClass(gift)}"
          data-gift-card-details-id="${escapeAttribute(gift.id)}"
          role="button"
          tabindex="0"
          aria-label="Ver detalhes de ${escapeAttribute(gift.name || "presente")}"
        >
          ${renderOwnGiftCardBadge(gift)}
          ${renderGiftCardFloatingAction(gift)}

          <div class="gift-card-media ${safeImageUrl ? "" : "without-image"}">
            ${
              safeImageUrl
                ? `
                  <img
                    src="${escapeAttribute(safeImageUrl)}"
                    class="gift-image"
                    alt="${escapeAttribute(gift.name || "Presente")}"
                  />
                `
                : '<span class="gift-card-placeholder" aria-hidden="true">💜</span>'
            }

            ${renderGiftCardStatus(gift)}
            ${renderCompactQuotaInfo(gift)}
          </div>

          <div class="gift-card-body">
            <span class="gift-card-category">${safeText(normalizeGiftCategory(gift))}</span>

            <h3>
              ${safeText(gift.name)}
            </h3>

            <div class="gift-card-meta-row">
              <div class="gift-price ${giftPrice ? "" : isCombinedGift ? "is-combined" : "is-empty"}">
                ${giftPrice || (isCombinedGift ? "Presente combinado" : "&nbsp;")}
              </div>

              ${renderGiftPaymentMethodIndicators(gift)}
            </div>
          </div>

          <div class="gift-card-actions">
          ${
            isQuotaGift(gift)
              ? renderCompactQuotaActions(gift)
              : renderCompactSingleGiftActions(gift)
          }
          </div>
        </div>
      `;
    })
    .join("");
}

function renderGiftCatalogDetails(gift) {
  const description = String(gift.description || "").trim();
  const paymentMethods = getGiftPaymentMethodOptions(gift);
  const cardPaymentEstimate =
    paymentMethods.some((method) => method.modifier === "card") &&
    hasGiftPrice(gift)
      ? formatPaymentCurrency(
          calculateCardPaymentTotalCents(gift.price) / 100,
        )
      : "";
  const quotaDetails = isQuotaGift(gift)
    ? renderQuotaInfo(gift)
    : "";
  const statusLabel = getGiftCardStatusLabel(gift);
  const statusClass = getGiftCardStatusClass(statusLabel);
  const statusSection = `
    <div class="gift-catalog-details-status-row">
      <span>Status</span>
      <strong class="gift-catalog-details-status ${escapeAttribute(statusClass)}">
        ${safeText(statusLabel)}
      </strong>
    </div>
  `;
  const price = renderGiftTotalPrice(gift);
  const isCombinedGift = isCombinedExternalGift(gift);
  const actions = isQuotaGift(gift)
    ? renderCompactQuotaActions(gift, {
        includeDetails: false,
        includeReservationManagement: true,
      })
    : renderCompactSingleGiftActions(gift, {
        includeDetails: false,
        includeReservationManagement: true,
      });
  const hasImage = Boolean(gift.image_url?.trim());
  const imageContent = hasImage
    ? `
      <img
        src="${escapeAttribute(getSafeUrl(gift.image_url))}"
        class="gift-catalog-details-image"
        alt="${escapeAttribute(gift.name || "Presente")}"
      />
    `
    : "";
  const mainContent = `
    <div class="gift-catalog-details-main">
      <span class="gift-card-category">${safeText(normalizeGiftCategory(gift))}</span>

      <h2>${safeText(gift.name)}</h2>
      ${statusSection}

      ${
        price
          ? `
            <div class="gift-price">
              ${safeText(price)}
            </div>
          `
          : isCombinedGift
            ? '<div class="gift-price is-combined">Presente combinado</div>'
            : ""
      }

      ${
        description
          ? `<p class="gift-catalog-details-description">${safeText(description)}</p>`
          : '<p class="gift-catalog-details-description muted">Sem descrição adicional.</p>'
      }
    </div>
  `;
  const paymentMethodsSection = `
    <div class="gift-catalog-details-section">
      <span>Formas disponíveis</span>
      ${
        paymentMethods.length
          ? `
            <div class="gift-payment-methods">
              ${paymentMethods
                .map(
                  (method) => `
                    <span class="gift-catalog-method">
                      <span
                        class="gift-payment-method-icon ${escapeAttribute(method.modifier)}"
                        aria-hidden="true"
                      >
                        ${renderGiftPaymentMethodIconSvg(method.modifier)}
                      </span>
                      ${safeText(method.label)}
                    </span>
                  `,
                )
                .join("")}
            </div>
            ${
              cardPaymentEstimate
                ? `
                  <p class="gift-catalog-details-description gift-catalog-card-estimate">
                    No cartão, total aproximado com taxa:
                    ${safeText(cardPaymentEstimate)}.
                  </p>
                `
                : ""
            }
          `
          : '<p class="gift-catalog-details-description muted">Nenhuma forma disponível no momento.</p>'
      }
    </div>
  `;
  const quotaSection = quotaDetails
    ? `
      <div class="gift-catalog-details-section">
        <span>Resumo das cotas</span>
        ${quotaDetails}
      </div>
    `
    : "";
  const actionsSection = actions.trim()
    ? `
      <div class="gift-catalog-details-section gift-catalog-details-actions">
        <span>Ações</span>
        <div class="gift-card-actions">
          ${actions}
        </div>
      </div>
    `
    : "";

  if (isQuotaGift(gift)) {
    return `
      <div class="gift-catalog-details is-quota ${hasImage ? "has-image" : ""}">
        <div class="gift-catalog-details-overview">
          ${imageContent}
          ${mainContent}
        </div>

        <div class="gift-catalog-details-side">
          ${paymentMethodsSection}
          ${quotaSection}
          ${actionsSection}
        </div>
      </div>
    `;
  }

  return `
    <div class="gift-catalog-details ${hasImage ? "has-image" : ""}">
      ${imageContent}
      ${mainContent}
      ${paymentMethodsSection}
      ${actionsSection}
    </div>
  `;
}

function getGiftTutorialSteps() {
  const isCouple = isCoupleInvite();

  return [
    {
      title: isCouple ? "O presente, do jeito de vocês" : "O presente, do seu jeito",
      blocks: [
        {
          type: "paragraph",
          text: isCouple
            ? "Cada presente tem seu jeitinho: alguns oferecem várias formas de presentear — PIX, cartão de crédito, compra online ou em loja física — e outros têm só uma ou duas opções. Vocês escolhem livremente a que preferirem."
            : "Cada presente tem seu jeitinho: alguns oferecem várias formas de presentear — PIX, cartão de crédito, compra online ou em loja física — e outros têm só uma ou duas opções. Você escolhe livremente a que preferir.",
        },
        {
          type: "paragraph",
          text: isCouple
            ? "Para começar, escolham um presente e toquem em “Presentear” (ou “Contribuir”, nas cotas). Depois da reserva, confiram as formas disponíveis e sigam as instruções."
            : "Para começar, escolha um presente e toque em “Presentear” (ou “Contribuir”, nas cotas). Depois da reserva, confira as formas disponíveis e siga as instruções.",
        },
        {
          type: "note",
          text: isCouple
            ? "Se mudarem de ideia, vocês podem cancelar a reserva do presente ou a contribuição por cotas enquanto ela ainda estiver pendente. Essa opção deixa de aparecer depois que avisarem os noivos pelo site que realizaram o pagamento ou a compra."
            : "Se você mudar de ideia, pode cancelar a reserva do presente ou a contribuição por cotas enquanto ela ainda estiver pendente. Essa opção deixa de aparecer depois que avisar os noivos pelo site que realizou o pagamento ou a compra.",
        },
      ],
    },
    {
      title: "O que os ícones contam",
      blocks: [
        {
          type: "paragraph",
          text: "Nos cards, os ícones mostram as formas disponíveis para cada presente:",
        },
        {
          type: "payment-methods",
          items: [
            {
              modifier: "pix",
              label: "PIX",
              description:
                "Contribuição em dinheiro recebida pelos noivos; as cotas também são pagas via PIX.",
            },
            {
              modifier: "card",
              label: "Cartão de crédito",
              description:
                "Contribuição em dinheiro pelo checkout do cartão.",
            },
            {
              modifier: "external",
              label: "Compra externa",
              description:
                "Compra do produto online ou em loja física para presentear os noivos com o item.",
            },
          ],
        },
        {
          type: "note",
          text: "Cada presente mostra somente os ícones das opções disponíveis para ele.",
        },
      ],
    },
    {
      title: isCouple ? "Contribuam com o valor" : "Contribua com o valor",
      blocks: [
        {
          type: "list",
          items: [
            isCouple
              ? "PIX — nessa opção, os noivos recebem o valor do presente. Usem o QR Code ou copiem o código para pagar pelo aplicativo do banco de vocês. Se o banco oferecer essa opção, vocês também poderão parcelar o PIX pelo próprio aplicativo."
              : "PIX — nessa opção, os noivos recebem o valor do presente. Use o QR Code ou copie o código para pagar pelo aplicativo do seu banco. Se o banco oferecer essa opção, você também poderá parcelar o PIX pelo próprio aplicativo.",
            isCouple
              ? "Cartão de crédito — os noivos recebem o valor do presente. Abram o checkout pelo botão indicado e confiram o total estimado com a taxa antes de concluir. Parcelamento ou condições do checkout podem alterar o valor."
              : "Cartão de crédito — os noivos recebem o valor do presente. Abra o checkout pelo botão indicado e confira o total estimado com a taxa antes de concluir. Parcelamento ou condições do checkout podem alterar o valor.",
          ],
        },
        {
          type: "note",
          text: isCouple
            ? "Em presentes por cotas, vocês escolhem a quantidade. A contribuição é feita via PIX e, se o banco oferecer, pode ser parcelada pelo próprio aplicativo."
            : "Em presentes por cotas, você escolhe a quantidade. A contribuição é feita via PIX e, se o banco oferecer, pode ser parcelada pelo próprio aplicativo.",
        },
      ],
    },
    {
      title: isCouple ? "Comprem o produto" : "Compre o produto",
      blocks: [
        {
          type: "list",
          items: [
            isCouple
              ? "Online — escolham uma das lojas ou links disponíveis e comprem o produto diretamente no site da loja."
              : "Online — escolha uma das lojas ou links disponíveis e compre o produto diretamente no site da loja.",
            isCouple
              ? "Loja física — sigam as informações exibidas e comprem o produto presencialmente."
              : "Loja física — siga as informações exibidas e compre o produto presencialmente.",
          ],
        },
        {
          type: "paragraph",
          text: isCouple
            ? "Assim, vocês presenteiam os noivos com o produto físico. A entrega pode ser combinada para o dia do casamento, outra data ou para a casa dos noivos. Se quiserem enviar para casa, falem com a gente para combinar e pedir o endereço."
            : "Assim, você presenteia os noivos com o produto físico. A entrega pode ser combinada para o dia do casamento, outra data ou para a casa dos noivos. Se quiser enviar para casa, fale com a gente para combinar e pedir o endereço.",
        },
      ],
    },
    {
      title: isCouple ? "Avisem os noivos" : "Avise os noivos",
      blocks: [
        {
          type: "paragraph",
          text: isCouple
            ? "Depois de pagarem via PIX ou cartão, toquem em “Já realizamos o pagamento”. Depois de comprarem em uma loja online ou física, toquem em “Já realizamos a compra”. Avisar pelo site ajuda os noivos a acompanhar o presente."
            : "Depois de pagar via PIX ou cartão, toque em “Já realizei o pagamento”. Depois de comprar em uma loja online ou física, toque em “Já realizei a compra”. Avisar pelo site ajuda os noivos a acompanhar o presente.",
        },
        {
          type: "note",
          text: "O presente continuará reservado até a confirmação manual dos noivos.",
        },
      ],
    },
  ];
}

function renderGiftTutorialStep(stepIndex) {
  if (!giftTutorialTitle || !giftTutorialBody) {
    return;
  }

  const steps = getGiftTutorialSteps();
  const safeIndex = Math.min(Math.max(stepIndex, 0), steps.length - 1);
  const step = steps[safeIndex];
  const stepNumber = safeIndex + 1;

  giftTutorialCurrentStep = safeIndex;
  giftTutorialTitle.textContent = step.title;
  giftTutorialBody.replaceChildren();

  step.blocks.forEach((block) => {
    if (block.type === "payment-methods") {
      const methods = document.createElement("div");
      methods.className = "gift-tutorial-methods";

      block.items.forEach((item) => {
        const row = document.createElement("div");
        row.className = "gift-tutorial-method";

        const icon = document.createElement("span");
        icon.className = `gift-payment-method-icon ${item.modifier}`;
        icon.setAttribute("aria-hidden", "true");
        icon.innerHTML = renderGiftPaymentMethodIconSvg(item.modifier);

        const copy = document.createElement("span");
        copy.className = "gift-tutorial-method-copy";

        const label = document.createElement("strong");
        label.textContent = item.label;

        const description = document.createElement("span");
        description.textContent = item.description;
        copy.append(label, description);
        row.append(icon, copy);
        methods.appendChild(row);
      });

      giftTutorialBody.appendChild(methods);
      return;
    }

    if (block.type === "list") {
      const list = document.createElement("ul");
      list.className = "gift-tutorial-list";

      block.items.forEach((item) => {
        const listItem = document.createElement("li");
        listItem.textContent = item;
        list.appendChild(listItem);
      });

      giftTutorialBody.appendChild(list);
      return;
    }

    const paragraph = document.createElement("p");
    paragraph.className = block.type === "note" ? "gift-tutorial-note" : "";
    paragraph.textContent = block.text;
    giftTutorialBody.appendChild(paragraph);
  });

  if (giftTutorialProgressLabel) {
    giftTutorialProgressLabel.textContent = `Etapa ${stepNumber} de ${steps.length}`;
  }

  if (giftTutorialProgressTrack) {
    giftTutorialProgressTrack.setAttribute("aria-valuenow", String(stepNumber));
  }

  if (giftTutorialProgressBar) {
    giftTutorialProgressBar.style.width = `${(stepNumber / steps.length) * 100}%`;
  }

  if (giftTutorialBackButton) {
    setElementVisibility(giftTutorialBackButton, safeIndex > 0);
  }

  if (giftTutorialNextButton) {
    giftTutorialNextButton.textContent =
      safeIndex === steps.length - 1 ? "Concluir" : "Próxima";
  }
}

function openGiftTutorial() {
  if (!giftTutorialModal) {
    return;
  }

  renderGiftTutorialStep(0);
  giftTutorialModal.classList.add("active");
  giftTutorialNextButton?.focus({ preventScroll: true });
}

function closeGiftTutorial() {
  giftTutorialModal?.classList.remove("active");
  giftTutorialFloatingButton?.focus({ preventScroll: true });
}

function openGiftCatalogDetails(gift) {
  if (!giftCatalogDetailsModal || !giftCatalogDetailsContent) {
    return;
  }

  replaceSafeContent(giftCatalogDetailsContent, renderGiftCatalogDetails(gift));
  giftCatalogDetailsModal.classList.add("active");
}

function closeGiftCatalogDetailsModal() {
  giftCatalogDetailsModal?.classList.remove("active");
}

function renderGifts(gifts) {
  const filteredGifts = getFilteredGifts(gifts);
  const grouped = {};

  renderPendingGifts(gifts);
  updateGiftCategoryFilterOptions(gifts);
  updateGiftFilterSummary(gifts.length, filteredGifts.length);

  if (!gifts.length) {
    const emptyState = document.createElement("div");
    const title = document.createElement("h2");
    const message = document.createElement("p");

    emptyState.className = "gifts-empty-state";
    title.textContent = "A lista de presentes ainda não está disponível";
    message.textContent =
      guest?.invite_type === "couple"
        ? "Estamos preparando tudo com carinho. Voltem em breve para conferir as opções."
        : "Estamos preparando tudo com carinho. Volte em breve para conferir as opções.";

    emptyState.append(title, message);
    giftsGrid.replaceChildren(emptyState);
    return;
  }

  if (!filteredGifts.length) {
    const emptyState = document.createElement("div");
    const title = document.createElement("h2");
    const message = document.createElement("p");

    emptyState.className = "gifts-empty-state";
    title.textContent = "Nenhum presente encontrado";
    message.textContent =
      guest?.invite_type === "couple"
        ? "Tentem ajustar os filtros para ver outras opções da lista."
        : "Tente ajustar os filtros para ver outras opções da lista.";

    emptyState.append(title, message);
    giftsGrid.replaceChildren(emptyState);
    return;
  }

  if (giftFilters.sort !== "category") {
    replaceSafeContent(giftsGrid, `
      <div class="gift-category-section">
        <div class="gift-category-header">
          <h2 class="section-title">
            Presentes encontrados
          </h2>
        </div>

        <div class="gifts-grid">
          ${renderGiftCards(filteredGifts)}
        </div>
      </div>
    `);
    return;
  }

  filteredGifts.forEach((gift) => {
    const category = normalizeGiftCategory(gift);

    if (!grouped[category]) {
      grouped[category] = [];
    }

    grouped[category].push(gift);
  });

  replaceSafeContent(giftsGrid, Object.keys(grouped)
    .map(
      (category) => `
      <div class="gift-category-section">
        <div class="gift-category-header">
          <h2 class="section-title">
            ${safeText(category)}
          </h2>
        </div>

        <div class="gifts-grid">
          ${renderGiftCards(grouped[category])}
        </div>
      </div>
    `,
    )
    .join(""));
}

/* Reserve Modal */
window.openReserveModal = function (gift) {
  selectedGift = gift;
  selectedContribution = null;

  const reserveModalDescription = document.getElementById(
    "reserveModalDescription",
  );

  if (reserveModalDescription) {
    reserveModalDescription.textContent =
      guest.invite_type === "couple"
        ? "Confirmem a reserva deste presente e, se desejarem, deixem uma mensagem para os noivos."
        : "Confirme a reserva deste presente e, se desejar, deixe uma mensagem para os noivos.";
  }

  document.getElementById("guestName").value = guest.name || "";

  document.getElementById("guestMessage").value = "";

  configureQuotaSelection(gift);

  reserveModal.classList.add("active");
};

function configureQuotaSelection(gift) {
  if (!quotaSelectionSection) {
    return;
  }

  const isQuota = isQuotaGift(gift);

  quotaSelectionSection.classList.toggle("is-hidden", !isQuota);

  if (!isQuota) {
    return;
  }

  quotaQuantityInput.value = 1;
  quotaQuantityInput.max = getAvailableQuotaCount(gift);
  updateQuotaSelectionSummary();
}

function updateQuotaSelectionSummary() {
  if (!selectedGift || !isQuotaGift(selectedGift)) {
    return;
  }

  const available = getAvailableQuotaCount(selectedGift);
  const quantity = Math.min(
    Math.max(1, Number(quotaQuantityInput.value || 1)),
    available,
  );

  quotaQuantityInput.value = quantity;
  quotaAvailabilityText.textContent =
    `${available} cota${available === 1 ? "" : "s"} ${available === 1 ? "disponível" : "disponíveis"}`;
  quotaTotalText.textContent =
    `Total: ${formatCurrency(quantity * getQuotaValue(selectedGift))}`;
}

function generatePixPayload(gift) {
  if (!hasGiftPrice(gift)) {
    showToast("⚠️ Este presente não possui valor para pagamento via PIX.");
    return "";
  }

  if (
    !settings?.pix_key ||
    !settings?.merchant_name ||
    !settings?.merchant_city
  ) {
    showToast("⚠️ As informações do PIX ainda não foram configuradas.");
    return "";
  }

  return PixPayment.generatePayload(settings, gift);
}

function buildContributionPixGift(gift, contribution) {
  const quantity = Number(contribution.quota_quantity || 1);

  return {
    id: contribution.id,
    name: `${gift.name} (${quantity} cota${quantity === 1 ? "" : "s"})`,
    price: contribution.total_value,
  };
}

async function syncQuotaGiftStatus(giftId) {
  const { data: gift, error: giftError } = await supabaseClient
    .from("gifts")
    .select("id, quota_count")
    .eq("id", giftId)
    .single();

  const { data: contributions, error: contributionsError } = await supabaseClient
    .from("gift_contributions")
    .select("quota_quantity, payment_status")
    .eq("gift_id", giftId);

  if (giftError || contributionsError) {
    console.error(giftError || contributionsError);
    return;
  }

  const total = Number(gift.quota_count || 0);
  const reserved = (contributions || []).reduce(
    (sum, contribution) => sum + Number(contribution.quota_quantity || 0),
    0,
  );
  const confirmed = (contributions || [])
    .filter((contribution) => contribution.payment_status === "Confirmado")
    .reduce(
      (sum, contribution) => sum + Number(contribution.quota_quantity || 0),
      0,
    );
  const informed = (contributions || [])
    .filter((contribution) => contribution.payment_status === "Informado")
    .reduce(
      (sum, contribution) => sum + Number(contribution.quota_quantity || 0),
      0,
    );

  let status = "Disponível";
  let paymentStatus = null;

  if (total > 0 && confirmed >= total) {
    status = "Comprado";
    paymentStatus = "Confirmado";
  } else if (total > 0 && reserved >= total) {
    status = "Reservado";
    paymentStatus =
      confirmed > 0
        ? "Parcialmente confirmado"
        : informed > 0
          ? "Parcialmente informado"
          : "Pendente";
  } else if (reserved > 0) {
    status = "Parcial";
    paymentStatus =
      confirmed > 0
        ? "Parcialmente confirmado"
        : informed > 0
          ? "Parcialmente informado"
          : "Pendente";
  }

  const { error } = await supabaseClient
    .from("gifts")
    .update({
      status,
      payment_status: paymentStatus,
    })
    .eq("id", giftId);

  if (error) {
    console.error(error);
  }
}

/* =========================
   Card Payment
========================= */

async function createCardPaymentLink(gift) {
  return gift?.card_payment_url || null;
}

async function openCardPayment(gift) {
  if (!gift) {
    return;
  }

  const paymentUrl = await createCardPaymentLink(gift);
  const safePaymentUrl = getSafeUrl(paymentUrl);

  if (safePaymentUrl) {
    window.open(safePaymentUrl, "_blank", "noopener,noreferrer");

    return;
  }

  showToast("💳 Link de pagamento com cartão não cadastrado.");
}

function renderExternalPurchaseOptions(gift) {
  const selectedMethod = gift.selected_purchase_method;

  const options = (gift.external_purchase_options || []).filter((option) => {
    if (selectedMethod === "online") {
      return option.type === "online";
    }

    if (selectedMethod === "physical") {
      return option.type === "physical";
    }

    return true;
  });
  currentExternalPurchaseOptions = options;

  if (!externalPurchaseOptions) {
    return;
  }

  externalPurchaseOptions.replaceChildren();
  externalPurchaseSection?.classList.toggle(
    "external-purchase-empty-section",
    !options.length,
  );

  if (!options.length) {
    const empty = document.createElement("p");

    empty.className = "external-option-empty external-purchase-empty";
    empty.textContent =
      `Nenhuma loja sugerida para esta forma de compra. A compra pode ser feita em qualquer local ${
        isCoupleInvite() ? "da preferência de vocês" : "de sua preferência"
      }.`;
    externalPurchaseOptions.appendChild(empty);

    return;
  }

  options.forEach((option, index) => {
    const isOnline = option.type === "online";
    const icon = document.createElement("span");
    const content = document.createElement("span");
    const store = document.createElement("strong");
    const action = document.createElement("em");
    const actionLabel = document.createElement("span");
    const button = document.createElement("button");
    const actionText = isOnline ? "Ir para site" : "Selecionar loja física";
    const isSelected =
      gift.selected_purchase_details?.store === option.store &&
      gift.selected_purchase_method === option.type;

    button.type = "button";
    button.className = `external-store-card${isSelected ? " selected" : ""}`;
    button.dataset.externalPurchaseIndex = index;
    icon.className = "external-store-icon";
    icon.textContent = isOnline ? "🛒" : "🏬";
    content.className = "external-store-content";
    store.textContent = option.store || "Opção de compra";
    actionLabel.textContent = isSelected ? "✓ Opção selecionada" : actionText;
    action.appendChild(actionLabel);

    if (isOnline && !isSelected) {
      const externalIcon = document.createElement("span");
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      const paths = [
        "M14 5h5v5",
        "M10 14 19 5",
        "M19 14v4.5a.5.5 0 0 1-.5.5h-13a.5.5 0 0 1-.5-.5v-13a.5.5 0 0 1 .5-.5H10",
      ];

      externalIcon.className = "external-store-link-icon";
      externalIcon.setAttribute("aria-hidden", "true");
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("focusable", "false");
      paths.forEach((pathDefinition) => {
        const path = document.createElementNS(
          "http://www.w3.org/2000/svg",
          "path",
        );

        path.setAttribute("d", pathDefinition);
        svg.appendChild(path);
      });
      externalIcon.appendChild(svg);
      action.appendChild(externalIcon);
    }

    content.appendChild(store);

    if (option.notes) {
      const notes = document.createElement("small");

      notes.textContent = option.notes;
      content.appendChild(notes);
    }

    content.appendChild(action);
    button.append(icon, content);
    externalPurchaseOptions.appendChild(button);
  });
}

window.selectExternalPurchaseOption = async function (option) {
  if (!selectedGift) {
    return;
  }

  const method = option.type === "physical" ? "physical" : "online";

  const success = await saveSelectedPurchaseMethod(
    selectedGift,
    method,
    option,
  );

  if (!success) {
    return;
  }

  if (option.type === "online" && option.url) {
    const safeUrl = SecurityUtils.getSafeUrl(option.url);

    if (safeUrl) {
      window.open(safeUrl, "_blank", "noopener,noreferrer");
    }
  }

  renderExternalPurchaseOptions(selectedGift);

  showToast("💜 Opção de compra selecionada!");
};

function openPurchaseMethodModal(gift) {
  selectedGift = gift;

  const options = [];

  function addPurchaseMethod(method, icon, title, description) {
    const button = document.createElement("button");
    const iconElement = document.createElement("span");
    const content = document.createElement("span");
    const strong = document.createElement("strong");
    const small = document.createElement("small");

    button.className = "purchase-method-card";
    button.dataset.purchaseMethod = method;
    iconElement.className = "purchase-method-icon";
    iconElement.textContent = icon;
    strong.textContent = title;
    small.textContent = description;
    content.append(strong, small);
    button.append(iconElement, content);
    options.push(button);
  }

  if (canUseMoneyPayment(gift)) {
    addPurchaseMethod("pix", "💠", "PIX", "QR-Code e código copia e cola");
  }

  if (canUseCardPayment(gift)) {
    addPurchaseMethod(
      "card",
      "💳",
      "Cartão de Crédito",
      "Pagamento via checkout externo",
    );
  }

  if (canUseExternalPurchase(gift)) {
    addPurchaseMethod(
      "online",
      "🛒",
      "Comprar Online",
      guest.invite_type === "couple"
        ? "Vejam lojas e links disponíveis"
        : "Veja lojas e links disponíveis",
    );
  }

  if (canUseExternalPurchase(gift)) {
    addPurchaseMethod(
      "physical",
      "🏬",
      "Loja Física",
      guest.invite_type === "couple"
        ? "Vejam informações de compra presencial"
        : "Veja informações de compra presencial",
    );
  }

  purchaseMethodOptions.replaceChildren();

  if (options.length) {
    purchaseMethodOptions.append(...options);
  } else {
    const empty = document.createElement("p");

    empty.className = "external-option-empty";
    empty.textContent =
      "As formas de presentear ainda serão cadastradas pelos noivos.";
    purchaseMethodOptions.appendChild(empty);
  }

  purchaseMethodModal.classList.add("active");
}

function configurePaymentModalTexts(gift) {
  const method = gift.selected_purchase_method;
  const copy = getGiftPaymentModalCopy(method);

  if (paymentThanksText) {
    paymentThanksText.textContent = copy.thanks;
  }

  if (method === "pix") {
    paymentModalTitle.textContent = "💜 Pagamento via PIX";

    paymentModalDescription.textContent = copy.description;

    paymentModalFooterText.textContent = copy.footer;

    confirmPaymentButton.textContent =
      getCompletedActionLabel("o pagamento");

    return;
  }

  if (method === "card") {
    paymentModalTitle.textContent = "💳 Pagamento com cartão";

    paymentModalDescription.textContent = copy.description;

    paymentModalFooterText.textContent = copy.footer;

    confirmPaymentButton.textContent =
      getCompletedActionLabel("o pagamento");

    return;
  }

  if (method === "online") {
    paymentModalTitle.textContent = "🛒 Compra online";

    paymentModalDescription.textContent = copy.description;

    paymentModalFooterText.textContent = copy.footer;

    confirmPaymentButton.textContent = getCompletedActionLabel("a compra");

    return;
  }

  if (method === "physical") {
    paymentModalTitle.textContent = "🏬 Compra em loja física";

    paymentModalDescription.textContent = copy.description;

    paymentModalFooterText.textContent = copy.footer;

    confirmPaymentButton.textContent = getCompletedActionLabel("a compra");

    return;
  }

  paymentModalTitle.textContent = "💜 Formas de presentear";

  paymentModalDescription.textContent = copy.description;

  paymentModalFooterText.textContent = copy.footer;

  confirmPaymentButton.textContent =
    getCompletedActionLabel("o pagamento / compra");
}

function updatePaymentGiftSummary(gift) {
  const giftNameElement = document.getElementById("pixGiftName");
  const giftPriceElement = document.getElementById("pixGiftPrice");
  const giftPriceLabelElement = giftPriceElement?.previousElementSibling;
  const giftPrice = renderPaymentGiftPrice(gift);

  if (giftNameElement) {
    giftNameElement.textContent = gift.name;
  }

  if (!giftPriceElement) {
    return;
  }

  giftPriceElement.textContent = giftPrice;
  setElementVisibility(giftPriceElement, Boolean(giftPrice));

  if (giftPriceLabelElement) {
    setElementVisibility(giftPriceLabelElement, Boolean(giftPrice));
  }
}

function updatePixInstallmentHint() {
  if (!pixInstallmentHint) {
    return;
  }

  pixInstallmentHint.textContent = isCoupleInvite()
    ? "Se o banco de vocês permitir, o PIX pode ser parcelado no app."
    : "Se o seu banco permitir, o PIX pode ser parcelado no app.";
}

/* PIX Modal */
window.openPixModalForContribution = function (gift, contribution) {
  selectedGift = gift;
  selectedContribution = contribution;

  const pixGift = buildContributionPixGift(gift, contribution);

  configurePaymentModalTexts({
    ...gift,
    selected_purchase_method: "pix",
  });

  updatePaymentGiftSummary(pixGift);

  if (moneyPaymentSection) {
    setElementVisibility(moneyPaymentSection, true);
    moneyPaymentSection.classList.remove("card-payment-standalone");
  }

  if (pixPaymentBlock) {
    setElementVisibility(pixPaymentBlock, true);
  }

  updatePixInstallmentHint();

  if (cardPaymentButton) {
    setElementVisibility(cardPaymentButton, true);
  }

  if (cardPaymentBlock) {
    setElementVisibility(cardPaymentBlock, false);
  }

  if (externalPurchaseSection) {
    setElementVisibility(externalPurchaseSection, false);
  }

  const pixPayload = generatePixPayload(pixGift);

  if (!pixPayload) {
    return false;
  }

  document.getElementById("pixKey").textContent = pixPayload;
  document.getElementById("pixQrCode").src = PixPayment.getQrCodeUrl(pixPayload);

  pixModal.classList.add("active");
  return true;
};

window.openPixModalForGift = function (gift) {
  selectedGift = gift;
  selectedContribution = null;

  configurePaymentModalTexts(gift);

  const selectedMethod = gift.selected_purchase_method;

  const showPix = selectedMethod === "pix";

  const showCard = selectedMethod === "card";

  const showOnline = selectedMethod === "online";

  const showPhysical = selectedMethod === "physical";

  const showMoney = showPix || showCard;

  const showExternal = showOnline || showPhysical;

  updatePaymentGiftSummary(gift);

  if (moneyPaymentSection) {
    setElementVisibility(moneyPaymentSection, showMoney);
    moneyPaymentSection.classList.toggle(
      "card-payment-standalone",
      showCard && !showPix,
    );
  }

  if (pixPaymentBlock) {
    setElementVisibility(pixPaymentBlock, showPix);
  }

  if (showPix) {
    updatePixInstallmentHint();
  }

  if (cardPaymentBlock) {
    setElementVisibility(cardPaymentBlock, showCard);
  }

  if (cardPaymentButton) {
    setElementVisibility(cardPaymentButton, showCard);
  }

  if (externalPurchaseSection) {
    setElementVisibility(externalPurchaseSection, showExternal);
  }

  if (showPix) {
    const pixPayload = generatePixPayload(gift);

    if (!pixPayload) {
      return false;
    }

    document.getElementById("pixKey").textContent = pixPayload;

    document.getElementById("pixQrCode").src =
      PixPayment.getQrCodeUrl(pixPayload);
  }

  if (showExternal) {
    renderExternalPurchaseOptions(gift);
  }

  pixModal.classList.add("active");
  return true;
};

async function saveSelectedPurchaseMethod(gift, method, details = null) {
  const { data, error } = await GuestData.setGiftPurchaseMethod(
    gift.id,
    method,
    details,
  );

  if (error || (GuestAuth.isSecureMode() && data !== true)) {
    console.error(error);
    showToast("Erro ao salvar forma de presentear.");
    return false;
  }

  selectedGift.selected_purchase_method = method;
  selectedGift.selected_purchase_details = details;

  await loadGifts();

  return true;
}

window.selectPurchaseMethod = async function (method) {
  if (method === "pix" && !generatePixPayload(selectedGift)) {
    return;
  }

  purchaseMethodModal.classList.remove("active");

  if (method === "pix") {
    const success = await saveSelectedPurchaseMethod(selectedGift, "pix", {
      type: "pix",
    });

    if (success) {
      openPixModalForGift(selectedGift);
    }

    return;
  }

  if (method === "card") {
    if (!canUseCardPayment(selectedGift)) {
      showToast("💳 Link de pagamento com cartão não cadastrado.");
      return;
    }

    const success = await saveSelectedPurchaseMethod(selectedGift, "card", {
      type: "card",
      url: selectedGift.card_payment_url,
    });

    if (success) {
      openPixModalForGift(selectedGift);
    }

    return;
  }

  if (method === "online" || method === "physical") {
    const success = await saveSelectedPurchaseMethod(
      selectedGift,
      method,
      null,
    );

    if (success) {
      openPixModalForGift(selectedGift);
    }

    return;
  }
};

/* Reserve Gift */
async function handleReservationAvailabilityChange(giftId, fallbackMessage) {
  closeReservationConfirmationModal();
  reserveModal.classList.remove("active");
  reserveForm.reset();
  selectedGift = null;
  const refreshedGifts = await loadGifts();
  const giftStillExists = refreshedGifts?.some((gift) => gift.id === giftId);
  const message =
    Array.isArray(refreshedGifts) && !giftStillExists
      ? "⚠️ Este presente foi removido e não está mais disponível. A lista foi atualizada."
      : fallbackMessage;

  showToast(message, 5000);
}

async function reserveGift(reservationData) {
  const { data, error } = await GuestData.reserveGift(
    selectedGift.id,
    reservationData,
  );

  if (error) {
    console.error(error);
    showToast("Erro ao reservar presente.");
    return null;
  }

  if (!data) {
    await handleReservationAvailabilityChange(
      selectedGift.id,
      "⚠️ Este presente acabou de ser reservado por outro convidado. A lista foi atualizada.",
    );
    return null;
  }

  GuestData.notifyPendingNotifications?.("gift_reserved", data.id).catch(
    console.error,
  );

  return data;
}

async function createQuotaContribution(reservationData) {
  const quantity = Number(quotaQuantityInput.value || 1);
  const available = getAvailableQuotaCount(selectedGift);
  const safeQuantity = Math.min(Math.max(1, quantity), available);
  const quotaValue = getQuotaValue(selectedGift);

  if (!available || safeQuantity <= 0) {
    showToast("Não há cotas disponíveis para este presente.");
    return null;
  }

  const { data, error } = await GuestData.reserveGiftQuotas(
    selectedGift.id,
    {
      ...reservationData,
      quotaValue,
    },
    safeQuantity,
  );

  if (error) {
    console.error(error);
    showToast("Erro ao reservar cotas.");
    return null;
  }

  if (!data) {
    await handleReservationAvailabilityChange(
      selectedGift.id,
      guest.invite_type === "couple"
        ? "⚠️ A quantidade de cotas disponível mudou. A lista foi atualizada para vocês tentarem novamente."
        : "⚠️ A quantidade de cotas disponível mudou. A lista foi atualizada para você tentar novamente.",
    );
    return null;
  }

  if (!GuestAuth.isSecureMode()) {
    await syncQuotaGiftStatus(selectedGift.id);
  }

  GuestData.notifyPendingNotifications?.(
    "gift_contribution_reserved",
    data.id,
  ).catch(console.error);

  return data;
}

async function completeReservation(reservationData) {
  if (isQuotaGift(selectedGift)) {
    const contribution = await createQuotaContribution(reservationData);

    if (!contribution) {
      return false;
    }

    closeReservationConfirmationModal();
    reserveModal.classList.remove("active");
    showEmailNotificationToast("💜 Cotas reservadas!");
    reserveForm.reset();

    await loadGifts();

    openPixModalForContribution(selectedGift, contribution);

    return true;
  }

  const reservedGift = await reserveGift(reservationData);

  if (!reservedGift) {
    return false;
  }

  closeReservationConfirmationModal();
  reserveModal.classList.remove("active");

  showEmailNotificationToast("💜 Presente reservado!");

  reserveForm.reset();

  await loadGifts();

  openPurchaseMethodModal(reservedGift);
  return true;
}

function closeReservationConfirmationModal() {
  reservationConfirmationModal.classList.remove("active");
  pendingReservationData = null;
}

function requestReservationConfirmation(reservationData) {
  const isCouple = guest.invite_type === "couple";
  const subject = isCouple ? "Vocês desejam" : "Você deseja";
  const isQuota = isQuotaGift(selectedGift);

  if (reservationConfirmationQuotaNotice) {
    reservationConfirmationQuotaNotice.textContent = isCouple
      ? "As contribuições por cotas são feitas via PIX. Se desejarem parcelar, vocês podem fazer isso pelo próprio banco, caso ele ofereça essa opção."
      : "As contribuições por cotas são feitas via PIX. Se desejar parcelar, você pode fazer isso pelo próprio banco, caso ele ofereça essa opção.";
    setElementVisibility(reservationConfirmationQuotaNotice, isQuota);
  }

  if (isQuota) {
    const quantity = Number(quotaQuantityInput.value || 1);
    const quotaLabel = quantity === 1 ? "cota" : "cotas";

    reservationConfirmationDescription.textContent =
      `${subject} reservar ${quantity} ${quotaLabel} deste presente?`;
  } else {
    reservationConfirmationDescription.textContent =
      `${subject} reservar este presente?`;
  }

  pendingReservationData = reservationData;
  reservationConfirmationModal.classList.add("active");
}

/* Submit Reservation */
reserveForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const reservationData = {
    name: guest.name,
    message: document.getElementById("guestMessage").value,
  };

  if (
    isQuotaGift(selectedGift) &&
    !generatePixPayload({
      ...selectedGift,
      price: getQuotaValue(selectedGift),
    })
  ) {
    return;
  }

  requestReservationConfirmation(reservationData);
});

confirmReservationConfirmation.addEventListener("click", async () => {
  if (!pendingReservationData) {
    return;
  }

  confirmReservationConfirmation.disabled = true;

  try {
    await completeReservation(pendingReservationData);
  } finally {
    confirmReservationConfirmation.disabled = false;
  }
});

document
  .getElementById("closeReservationConfirmationModal")
  .addEventListener("click", closeReservationConfirmationModal);

document
  .getElementById("cancelReservationConfirmation")
  .addEventListener("click", closeReservationConfirmationModal);

/* Payment Report */
async function reportContributionPayment(gift, contribution) {
  const { data, error } = await GuestData.reportContributionPayment(
    contribution.id,
  );

  if (error || (GuestAuth.isSecureMode() && data !== true)) {
    console.error(error);
    showToast("Erro ao informar pagamento.");
    return false;
  }

  showEmailNotificationToast("💜 Pagamento informado com sucesso!");

  if (!GuestAuth.isSecureMode()) {
    await syncQuotaGiftStatus(gift.id);
  }

  GuestData.notifyPendingNotifications?.(
    "gift_contribution_payment_reported",
    contribution.id,
  ).catch(console.error);

  await loadGifts();
  selectedContribution = null;
  return true;
}

window.markPaymentAsDone = async function (gift) {
  if (!gift?.selected_purchase_method) {
    showToast(
      guest.invite_type === "couple"
        ? "⚠️ Escolham primeiro como desejam presentear."
        : "⚠️ Escolha primeiro como deseja presentear.",
    );
    return false;
  }

  const isPurchase = isGiftPurchase(gift);
  const action = isPurchase ? "compra" : "pagamento";
  const informedAction = isPurchase ? "Compra informada" : "Pagamento informado";
  const { data, error } = await GuestData.reportGiftPayment(gift);

  if (error || (GuestAuth.isSecureMode() && data !== true)) {
    console.error(error);
    showToast(`Erro ao informar ${action}.`);
    return false;
  }

  showEmailNotificationToast(`💜 ${informedAction} com sucesso!`);
  GuestData.notifyPendingNotifications?.(
    "gift_payment_reported",
    gift.id,
  ).catch(console.error);
  await loadGifts();
  return true;
};

function closePaymentConfirmationModal() {
  paymentConfirmationModal.classList.remove("active");
  pendingPaymentConfirmation = null;
}

function getCoupleWhatsAppNumber() {
  return String(settings?.whatsapp_number || "").replace(/\D/g, "");
}

function getContactCoupleMessage(gift = null, contribution = null) {
  if (!gift) {
    return isCoupleInvite()
      ? "Olá! Gostaríamos de tirar uma dúvida sobre a lista de presentes."
      : "Olá! Gostaria de tirar uma dúvida sobre a lista de presentes.";
  }

  const isCouple = isCoupleInvite();
  const verb = isCouple ? "Gostaríamos" : "Gostaria";
  const subject = contribution
    ? `nossa contribuição por cota do presente "${gift.name}"`
    : `nossa reserva do presente "${gift.name}"`;

  if (!isCouple) {
    return contribution
      ? `Olá! Gostaria de ajustar minha contribuição por cota do presente "${gift.name}".`
      : `Olá! Gostaria de ajustar minha reserva do presente "${gift.name}".`;
  }

  return `Olá! ${verb} de ajustar ${subject}.`;
}

function contactCoupleAboutGift(gift = null, contribution = null) {
  const whatsappNumber = getCoupleWhatsAppNumber();

  if (!whatsappNumber) {
    const targetLabel = contribution ? "esta cota" : "este presente";

    showToast(
      isCoupleInvite()
        ? `💜 Falem com os noivos para ajustar ${targetLabel}.`
        : `💜 Fale com os noivos para ajustar ${targetLabel}.`,
      5000,
    );
    return;
  }

  const message = getContactCoupleMessage(gift, contribution);
  const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank", "noopener,noreferrer");
}

function closeContactCoupleModal() {
  contactCoupleModal.classList.remove("active");
  pendingCoupleContact = null;
}

function openContactCoupleModal(gift = null, contribution = null, options = {}) {
  const isCouple = isCoupleInvite();
  const isHelp = options.mode === "help" || !gift;
  const contactSubject = isCouple ? "vocês enviarem" : "você enviar";
  const reservationType = contribution ? "esta cota" : "este presente";
  const reservationStatus = contribution
    ? "informada ou confirmada"
    : "informado ou confirmado";
  const hasWhatsAppNumber = Boolean(getCoupleWhatsAppNumber());

  pendingCoupleContact = { gift, contribution };
  contactCoupleTitle.textContent = isHelp
    ? "Dúvidas sobre os presentes?"
    : "Falar com os noivos?";
  contactCoupleDescription.textContent = isHelp
    ? hasWhatsAppNumber
      ? `Se ${isCouple ? "vocês tiverem" : "você tiver"} alguma dúvida sobre reserva, pagamento, cotas ou formas de presentear, ${isCouple ? "podem" : "pode"} falar diretamente com os noivos. Ao continuar, abriremos o WhatsApp com uma mensagem pronta para ${contactSubject}.`
      : `Se ${isCouple ? "vocês tiverem" : "você tiver"} alguma dúvida sobre reserva, pagamento, cotas ou formas de presentear, ${isCouple ? "falem" : "fale"} diretamente com os noivos.`
    : hasWhatsAppNumber
      ? `Como ${reservationType} já foi ${reservationStatus}, qualquer ajuste precisa ser combinado diretamente com os noivos. Ao continuar, abriremos o WhatsApp com uma mensagem pronta para ${contactSubject}.`
      : `Como ${reservationType} já foi ${reservationStatus}, qualquer ajuste precisa ser combinado diretamente com os noivos.`;
  confirmContactCouple.textContent = hasWhatsAppNumber
    ? "Abrir WhatsApp"
    : "Entendi";
  contactCoupleModal.classList.add("active");
}

function closeCancelReservationModal() {
  cancelReservationModal.classList.remove("active");
  pendingReservationCancellation = null;
}

function openCancelReservationModal(gift, contribution = null) {
  const subject = isCoupleInvite() ? "Vocês desejam" : "Você deseja";

  pendingReservationCancellation = { gift, contribution };
  cancelReservationTitle.textContent = contribution
    ? "Cancelar cota?"
    : "Cancelar reserva?";
  cancelReservationDescription.textContent = contribution
    ? `${subject} cancelar esta contribuição? As cotas reservadas voltarão a ficar disponíveis.`
    : `${subject} cancelar esta reserva? O presente voltará a ficar disponível para outros convidados.`;
  confirmCancelReservation.textContent = contribution
    ? "Sim, cancelar cota"
    : "Sim, cancelar reserva";
  cancelReservationModal.classList.add("active");
}

async function cancelPendingReservation(gift, contribution = null) {
  const { data, error } = contribution
    ? await GuestData.cancelGiftContribution(contribution.id)
    : await GuestData.cancelGiftReservation(gift.id);

  if (error || (GuestAuth.isSecureMode() && data !== true)) {
    console.error(error);
    showToast(
      contribution
        ? "Não foi possível cancelar esta cota."
        : "Não foi possível cancelar esta reserva.",
      5000,
    );
    return false;
  }

  closeCancelReservationModal();
  pixModal.classList.remove("active");
  closeGiftCatalogDetailsModal();

  showEmailNotificationToast(
    contribution
      ? "💜 Cota cancelada. Ela voltou a ficar disponível."
      : "💜 Reserva cancelada. O presente voltou a ficar disponível.",
    5000,
  );

  if (contribution && !GuestAuth.isSecureMode()) {
    await syncQuotaGiftStatus(gift.id);
  }

  GuestData.notifyPendingNotifications?.(
    contribution ? "gift_contribution_cancelled" : "gift_reservation_cancelled",
    contribution ? contribution.id : gift.id,
  ).catch(console.error);

  await loadGifts();
  return true;
}

window.requestPaymentConfirmation = function (gift, contribution = null) {
  const isPurchase = !contribution && isGiftPurchase(gift);
  const action = isPurchase ? "compra" : "pagamento";
  const actionWithArticle = isPurchase ? "a compra" : "o pagamento";
  const subject = guest.invite_type === "couple" ? "vocês" : "você";
  const completedVerb =
    guest.invite_type === "couple" ? "realizaram" : "realizou";
  const confirmVerb =
    guest.invite_type === "couple" ? "Confirmem" : "Confirme";

  pendingPaymentConfirmation = { gift, contribution };
  paymentConfirmationTitle.textContent = `Confirmar ${action}?`;
  paymentConfirmationDescription.textContent =
    `${confirmVerb} somente se ${subject} já ${completedVerb} ${actionWithArticle}. ` +
    "Receberemos a informação e faremos a validação depois.";
  confirmPaymentConfirmation.textContent = `Sim, confirmar ${action}`;
  paymentConfirmationModal.classList.add("active");
};

function handlePublicGiftAction(action, giftId, contributionId = "") {
  const gift = findGiftById(giftId);

  if (!gift) {
    showToast("⚠️ Este presente foi atualizado. Recarregue a lista e tente novamente.");
    loadGifts();
    return;
  }

  const contribution = contributionId
    ? findContributionById(gift, contributionId)
    : null;

  if (contributionId && !contribution) {
    showToast("⚠️ Esta reserva foi atualizada. Recarregue a lista e tente novamente.");
    loadGifts();
    return;
  }

  if (action === "reserve") {
    openReserveModal(gift);
    return;
  }

  if (action === "open-catalog-details") {
    openGiftCatalogDetails(gift);
    return;
  }

  if (action === "open-purchase-method") {
    openPurchaseMethodModal(gift);
    return;
  }

  if (action === "cancel-reservation") {
    if (contribution) {
      if (canCancelGiftContribution(contribution)) {
        openCancelReservationModal(gift, contribution);
      } else {
        openContactCoupleModal(gift, contribution);
      }
      return;
    }

    if (canCancelGiftReservation(gift)) {
      openCancelReservationModal(gift);
    } else {
      openContactCoupleModal(gift);
    }
    return;
  }

  if (action === "contact-couple") {
    openContactCoupleModal(gift, contribution);
    return;
  }

  if (action === "confirm-gift-payment") {
    requestPaymentConfirmation(gift);
    return;
  }

  if (action === "open-gift-details") {
    openPixModalForGift(gift);
    return;
  }

  if (action === "confirm-contribution-payment") {
    requestPaymentConfirmation(gift, contribution);
    return;
  }

  if (action === "open-contribution-pix") {
    openPixModalForContribution(gift, contribution);
    return;
  }
}

function shouldIgnoreGiftCardDetailsClick(target) {
  return Boolean(
    target.closest(
      "button, a, input, select, textarea, label, [data-gift-action]",
    ),
  );
}

function openGiftCardDetailsFromElement(element) {
  const giftId = element?.dataset?.giftCardDetailsId;
  const gift = findGiftById(giftId);

  if (!gift) {
    showToast("⚠️ Este presente foi atualizado. Recarregue a lista e tente novamente.");
    loadGifts();
    return;
  }

  openGiftCatalogDetails(gift);
}

document
  .getElementById("confirmPaymentButton")
  .addEventListener("click", () => {
    if (!selectedGift) {
      return;
    }

    requestPaymentConfirmation(selectedGift, selectedContribution);
  });

confirmPaymentConfirmation.addEventListener("click", async () => {
  if (!pendingPaymentConfirmation) {
    return;
  }

  const { gift, contribution } = pendingPaymentConfirmation;
  confirmPaymentConfirmation.disabled = true;

  const success = contribution
    ? await reportContributionPayment(gift, contribution)
    : await markPaymentAsDone(gift);

  confirmPaymentConfirmation.disabled = false;

  if (!success) {
    return;
  }

  closePaymentConfirmationModal();
  pixModal.classList.remove("active");
});

document
  .getElementById("closePaymentConfirmationModal")
  .addEventListener("click", closePaymentConfirmationModal);

document
  .getElementById("cancelPaymentConfirmation")
  .addEventListener("click", closePaymentConfirmationModal);

confirmCancelReservation.addEventListener("click", async () => {
  if (!pendingReservationCancellation) {
    return;
  }

  const { gift, contribution } = pendingReservationCancellation;
  confirmCancelReservation.disabled = true;

  try {
    await cancelPendingReservation(gift, contribution);
  } finally {
    confirmCancelReservation.disabled = false;
  }
});

document
  .getElementById("closeCancelReservationModal")
  .addEventListener("click", closeCancelReservationModal);

document
  .getElementById("backCancelReservation")
  .addEventListener("click", closeCancelReservationModal);

confirmContactCouple.addEventListener("click", () => {
  if (!pendingCoupleContact) {
    closeContactCoupleModal();
    return;
  }

  const { gift, contribution } = pendingCoupleContact;

  if (!getCoupleWhatsAppNumber()) {
    closeContactCoupleModal();
    return;
  }

  contactCoupleAboutGift(gift, contribution);
  closeContactCoupleModal();
});

document
  .getElementById("closeContactCoupleModal")
  .addEventListener("click", closeContactCoupleModal);

document
  .getElementById("backContactCouple")
  .addEventListener("click", closeContactCoupleModal);

giftsGrid?.addEventListener("click", (event) => {
  const button = event.target.closest("[data-gift-action]");

  if (button) {
    handlePublicGiftAction(
      button.dataset.giftAction,
      button.dataset.giftId,
      button.dataset.contributionId,
    );
    return;
  }

  const card = event.target.closest("[data-gift-card-details-id]");

  if (!card || shouldIgnoreGiftCardDetailsClick(event.target)) {
    return;
  }

  openGiftCardDetailsFromElement(card);
});

giftsGrid?.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" && event.key !== " ") {
    return;
  }

  const card = event.target.closest("[data-gift-card-details-id]");

  if (!card || shouldIgnoreGiftCardDetailsClick(event.target)) {
    return;
  }

  event.preventDefault();
  openGiftCardDetailsFromElement(card);
});

giftCatalogDetailsContent?.addEventListener("click", (event) => {
  const button = event.target.closest("[data-gift-action]");

  if (!button) {
    return;
  }

  giftCatalogDetailsModal?.classList.remove("active");
  handlePublicGiftAction(
    button.dataset.giftAction,
    button.dataset.giftId,
    button.dataset.contributionId,
  );
});

giftsPendingSection?.addEventListener("click", (event) => {
  const button = event.target.closest("[data-gift-action]");

  if (button) {
    handlePublicGiftAction(
      button.dataset.giftAction,
      button.dataset.giftId,
      button.dataset.contributionId,
    );
    return;
  }

  const card = event.target.closest("[data-gift-card-details-id]");

  if (!card || shouldIgnoreGiftCardDetailsClick(event.target)) {
    return;
  }

  openGiftCardDetailsFromElement(card);
});

giftsPendingSection?.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" && event.key !== " ") {
    return;
  }

  const card = event.target.closest("[data-gift-card-details-id]");

  if (!card || shouldIgnoreGiftCardDetailsClick(event.target)) {
    return;
  }

  event.preventDefault();
  openGiftCardDetailsFromElement(card);
});

purchaseMethodOptions?.addEventListener("click", (event) => {
  const button = event.target.closest("[data-purchase-method]");

  if (button) {
    selectPurchaseMethod(button.dataset.purchaseMethod);
  }
});

externalPurchaseOptions?.addEventListener("click", (event) => {
  const button = event.target.closest("[data-external-purchase-index]");

  if (!button) {
    return;
  }

  const option = currentExternalPurchaseOptions[
    Number(button.dataset.externalPurchaseIndex)
  ];

  if (option) {
    selectExternalPurchaseOption(option);
  }
});

/* Copy PIX */
document.getElementById("copyPixButton").addEventListener("click", async () => {
  try {
    const pixGift =
      selectedGift && selectedContribution
        ? buildContributionPixGift(selectedGift, selectedContribution)
        : selectedGift;
    const pixCode = pixGift ? generatePixPayload(pixGift) : "";

    await navigator.clipboard.writeText(pixCode);

    showToast("💜 Código PIX copiado!");
  } catch {
    showToast("Erro ao copiar código PIX.");
  }
});

/* =========================
   Card Payment
========================= */

if (cardPaymentButton) {
  cardPaymentButton.addEventListener("click", async () => {
    await openCardPayment(selectedGift);
  });
}

/* Close Modals */
document.getElementById("closeReserveModal").addEventListener("click", () => {
  reserveModal.classList.remove("active");
});

document.getElementById("closePixModal").addEventListener("click", () => {
  pixModal.classList.remove("active");
});

document
  .getElementById("closeGiftCatalogDetailsModal")
  ?.addEventListener("click", closeGiftCatalogDetailsModal);

window.addEventListener("click", (e) => {
  if (e.target === giftCatalogDetailsModal) {
    closeGiftCatalogDetailsModal();
  }

  if (e.target === giftTutorialModal) {
    closeGiftTutorial();
  }

  if (e.target === reserveModal) {
    reserveModal.classList.remove("active");
  }

  if (e.target === purchaseMethodModal) {
    purchaseMethodModal.classList.remove("active");
  }

  if (e.target === reservationConfirmationModal) {
    closeReservationConfirmationModal();
  }

  if (e.target === pixModal) {
    pixModal.classList.remove("active");
  }

  if (e.target === paymentConfirmationModal) {
    closePaymentConfirmationModal();
  }

  if (e.target === cancelReservationModal) {
    closeCancelReservationModal();
  }

  if (e.target === contactCoupleModal) {
    closeContactCoupleModal();
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeGiftCatalogDetailsModal();
    closeGiftTutorial();
    reserveModal.classList.remove("active");
    closeReservationConfirmationModal();
    purchaseMethodModal.classList.remove("active");
    pixModal.classList.remove("active");
    closePaymentConfirmationModal();
    closeCancelReservationModal();
    closeContactCoupleModal();
  }
});

/* Init */
async function init() {
  await loadSettings();
  await updateGiftEmailHint();
  await loadGifts();
}

init();
