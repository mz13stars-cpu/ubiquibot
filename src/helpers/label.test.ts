import { listLabelsForRepo } from "./label";

function createContextWithPages(pages: Array<Array<{ name: string }>>) {
  const listLabelsForRepoMock = jest
    .fn()
    .mockImplementation(({ page }: { page: number }) => ({
      status: 200,
      data: pages[page - 1] ?? [],
    }));

  return {
    context: {
      event: {
        payload: {
          repository: {
            owner: { login: "ubiquity" },
            name: "ubiquibot",
          },
        },
        octokit: {
          rest: {
            issues: {
              listLabelsForRepo: listLabelsForRepoMock,
            },
          },
        },
      },
      logger: {
        fatal: jest.fn((message: string) => new Error(message)),
      },
    },
    listLabelsForRepoMock,
  };
}

describe("listLabelsForRepo", () => {
  it("returns labels from every page instead of only the first 100 labels", async () => {
    const firstPage = Array.from({ length: 100 }, (_, index) => ({
      name: `Label ${index}`,
    }));
    const secondPage = [{ name: "Priority: 2 (Medium)" }];
    const { context, listLabelsForRepoMock } = createContextWithPages([
      firstPage,
      secondPage,
    ]);

    const labels = await listLabelsForRepo(context as never);

    expect(labels).toHaveLength(101);
    expect(labels.at(-1)?.name).toBe("Priority: 2 (Medium)");
    expect(listLabelsForRepoMock).toHaveBeenCalledTimes(2);
    expect(listLabelsForRepoMock).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({ per_page: 100, page: 1 })
    );
    expect(listLabelsForRepoMock).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({ per_page: 100, page: 2 })
    );
  });
});
