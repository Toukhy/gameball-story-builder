import { StoryInput, buildStoryHtml } from "./templateEngine";
import {
  AzureDevOpsConfig,
  CreateWorkItemResult,
  createUserStory,
} from "./azureDevOps";

export interface PushResult extends CreateWorkItemResult {
  pushedAt: string;
}

/**
 * The single function the UI calls.
 * Takes the story input + Azure config, builds the HTML from the template,
 * pushes to Azure DevOps, and returns the result.
 */
export async function buildAndPushStory(
  input: StoryInput,
  config: AzureDevOpsConfig
): Promise<PushResult> {
  // Step 1: Build HTML from template
  const html = buildStoryHtml(input);

  // Step 2: Push to Azure DevOps
  const result = await createUserStory(config, input.title, html);

  // Step 3: Return result with timestamp
  return {
    ...result,
    pushedAt: new Date().toISOString(),
  };
}
