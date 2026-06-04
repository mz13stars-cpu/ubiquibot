import { Context } from "../types/context";
import { Label } from "../types/label";
import { GitHubPayload } from "../types/payload";

// cspell:disable
const COLORS = { default: "ededed", price: "1f883d" };
// cspell:enable

export async function listLabelsForRepo(context: Context): Promise<Label[]> {
  const payload = context.event.payload as GitHubPayload;
  const labels: Label[] = [];
  let page = 1;

  while (true) {
    const res = await context.event.octokit.rest.issues.listLabelsForRepo({
      owner: payload.repository.owner.login,
      repo: payload.repository.name,
      per_page: 100,
      page,
    });

    if (res.status !== 200) {
      throw context.logger.fatal("Failed to fetch lists of labels", { status: res.status });
    }

    labels.push(...res.data);

    if (res.data.length < 100) {
      return labels;
    }

    page += 1;
  }
}

export async function createLabel(
  context: Context,
  name: string,
  labelType = "default" as keyof typeof COLORS
): Promise<void> {
  const payload = context.event.payload as GitHubPayload;
  await context.event.octokit.rest.issues.createLabel({
    owner: payload.repository.owner.login,
    repo: payload.repository.name,
    name,
    color: COLORS[labelType],
  });
}
