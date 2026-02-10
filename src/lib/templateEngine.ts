/**
 * Story input — the only thing the user fills in.
 * Everything else is generated from the template.
 */
export interface StoryInput {
  title: string;
  role: string;        // "As a ___"
  goal: string;        // "I want ___"
  outcome: string;     // "So that ___"
  currentSituation: string;
  proposedChange: string;
  impactedAreas: string;
  functionalRequirements: string[];
  behaviorAndLogic: string[];
  validationAndErrorHandling: string[];
  dataAccuracy: string[];
  uiApiBehavior: string[];
  backwardCompatibility: string[];
  performanceAndScalability: string[];
  securityAndPermissions: string[];
  documentation: string[];
  plansShopify: string[];   // e.g. ["Free", "Pro", "GURU"]
  plansSalla: string[];     // e.g. ["Free", "Pro", "GURU"]
  plansEnterprise: boolean;
  notesAndAssumptions: string[];
}

function renderBulletList(items: string[]): string {
  if (!items || items.length === 0) return "<ul><li>N/A</li></ul>";
  return "<ul>" + items.map((item) => `<li>${escapeHtml(item)}</li>`).join("") + "</ul>";
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Takes the simple StoryInput and produces the full HTML
 * that gets pushed into the Azure DevOps Description field.
 */
export function buildStoryHtml(input: StoryInput): string {
  const plansItems: string[] = [];
  if (input.plansShopify.length > 0) {
    plansItems.push(`Shopify: ${input.plansShopify.join(", ")}`);
  }
  if (input.plansSalla.length > 0) {
    plansItems.push(`Salla: ${input.plansSalla.join(", ")}`);
  }
  if (input.plansEnterprise) {
    plansItems.push("Enterprise");
  }

  return `
<h2>User Story</h2>
<p>
  <strong>As a</strong> ${escapeHtml(input.role)}<br>
  <strong>I want</strong> ${escapeHtml(input.goal)}<br>
  <strong>So that</strong> ${escapeHtml(input.outcome)}
</p>
<hr>

<h2>Description</h2>
<p>${escapeHtml(input.currentSituation)}</p>
<p>${escapeHtml(input.proposedChange)}</p>
<p>${escapeHtml(input.impactedAreas)}</p>
<hr>

<h2>Acceptance Criteria</h2>

<h3>Functional Requirements</h3>
${renderBulletList(input.functionalRequirements)}

<h3>Behavior &amp; Logic</h3>
${renderBulletList(input.behaviorAndLogic)}

<h3>Validation &amp; Error Handling</h3>
${renderBulletList(input.validationAndErrorHandling)}

<h3>Data Accuracy &amp; Consistency</h3>
${renderBulletList(input.dataAccuracy)}

<h3>UI / API Behavior</h3>
${renderBulletList(input.uiApiBehavior)}

<h3>Backward Compatibility</h3>
${renderBulletList(input.backwardCompatibility)}

<h3>Performance &amp; Scalability</h3>
${renderBulletList(input.performanceAndScalability)}

<h3>Security &amp; Permissions</h3>
${renderBulletList(input.securityAndPermissions)}

<h3>Documentation</h3>
${renderBulletList(input.documentation)}

<h3>Plans</h3>
${renderBulletList(plansItems)}
<hr>

<h2>Notes / Assumptions</h2>
${renderBulletList(input.notesAndAssumptions)}
`.trim();
}

/**
 * Returns a blank/default StoryInput with empty fields.
 */
export function createBlankStory(): StoryInput {
  return {
    title: "",
    role: "",
    goal: "",
    outcome: "",
    currentSituation: "",
    proposedChange: "",
    impactedAreas: "",
    functionalRequirements: [""],
    behaviorAndLogic: [""],
    validationAndErrorHandling: [""],
    dataAccuracy: [""],
    uiApiBehavior: [""],
    backwardCompatibility: [""],
    performanceAndScalability: [""],
    securityAndPermissions: [""],
    documentation: [""],
    plansShopify: [],
    plansSalla: [],
    plansEnterprise: false,
    notesAndAssumptions: [""],
  };
}
