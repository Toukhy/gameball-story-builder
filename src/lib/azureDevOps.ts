export interface AzureDevOpsConfig {
  org: string;
  project: string;
  pat: string;
  areaPath: string;
  iterationPath: string;
}

export interface CreateWorkItemResult {
  id: number;
  title: string;
  state: string;
  url: string;
}

function getAuthHeader(pat: string): string {
  return "Basic " + btoa(":" + pat);
}

export async function testConnection(config: AzureDevOpsConfig): Promise<boolean> {
  const response = await fetch(
    `https://dev.azure.com/${encodeURIComponent(config.org)}/_apis/projects?api-version=7.1`,
    {
      headers: { Authorization: getAuthHeader(config.pat) },
    }
  );
  return response.ok;
}

export async function fetchTeams(
  config: AzureDevOpsConfig
): Promise<{ name: string; id: string }[]> {
  const response = await fetch(
    `https://dev.azure.com/${encodeURIComponent(config.org)}/_apis/projects/${encodeURIComponent(config.project)}/teams?api-version=7.1`,
    {
      headers: { Authorization: getAuthHeader(config.pat) },
    }
  );
  if (!response.ok) throw new Error("Failed to fetch teams");
  const data = await response.json();
  return data.value.map((t: any) => ({ name: t.name, id: t.id }));
}

export async function fetchTeamSettings(
  config: AzureDevOpsConfig,
  teamId: string
): Promise<{ areaPath: string; iterationPath: string }> {
  const [fieldRes, settingsRes] = await Promise.all([
    fetch(
      `https://dev.azure.com/${encodeURIComponent(config.org)}/${encodeURIComponent(config.project)}/${teamId}/_apis/work/teamsettings/teamfieldvalues?api-version=7.1`,
      { headers: { Authorization: getAuthHeader(config.pat) } }
    ),
    fetch(
      `https://dev.azure.com/${encodeURIComponent(config.org)}/${encodeURIComponent(config.project)}/${teamId}/_apis/work/teamsettings?api-version=7.1`,
      { headers: { Authorization: getAuthHeader(config.pat) } }
    ),
  ]);

  if (!fieldRes.ok || !settingsRes.ok) throw new Error("Failed to fetch team settings");

  const fieldData = await fieldRes.json();
  const settingsData = await settingsRes.json();

  return {
    areaPath: fieldData.defaultValue,
    iterationPath: settingsData.defaultIteration?.path
      ? settingsData.backlogIteration.name + settingsData.defaultIteration.path
      : settingsData.backlogIteration.name,
  };
}

export async function createUserStory(
  config: AzureDevOpsConfig,
  title: string,
  descriptionHtml: string
): Promise<CreateWorkItemResult> {
  const body = [
    { op: "add", path: "/fields/System.Title", value: title },
    { op: "add", path: "/fields/System.Description", value: descriptionHtml },
    { op: "add", path: "/fields/System.State", value: "New" },
    { op: "add", path: "/fields/System.AreaPath", value: config.areaPath },
    { op: "add", path: "/fields/System.IterationPath", value: config.iterationPath },
  ];

  const response = await fetch(
    `https://dev.azure.com/${encodeURIComponent(config.org)}/${encodeURIComponent(config.project)}/_apis/wit/workitems/$User%20Story?api-version=7.1`,
    {
      method: "POST",
      headers: {
        Authorization: getAuthHeader(config.pat),
        "Content-Type": "application/json-patch+json",
      },
      body: JSON.stringify(body),
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to create work item");
  }

  const data = await response.json();
  return {
    id: data.id,
    title: data.fields["System.Title"],
    state: data.fields["System.State"],
    url: data._links?.html?.href || `https://dev.azure.com/${config.org}/${config.project}/_workitems/edit/${data.id}`,
  };
}
