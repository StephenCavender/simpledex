import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const workflow = readFileSync(
  resolve(__dirname, "../../../.eas/workflows/deploy-production.yml"),
  "utf8",
);

describe("mobile production release workflow", () => {
  it("runs only from the mobile release branch or an explicit manual run", () => {
    expect(workflow).toContain("branches: [release/mobile]");
    expect(workflow).toContain("workflow_dispatch:");
    expect(workflow).toContain("force_android_store:");
    expect(workflow).toContain("force_ios_store:");
  });

  it("does not interrupt an active release or retain stale queued releases", () => {
    expect(workflow).toContain("group: mobile-production-release");
    expect(workflow).toContain("cancel_in_progress: false");
    expect(workflow).toContain("queue: single");
  });

  it("gates every release on the required repository checks", () => {
    expect(workflow).toContain("needs: [validate]");
    expect(workflow).toContain("run: bun run lint");
    expect(workflow).toContain("run: bun run build");
    expect(workflow).toContain("run: bun run check-types");
    expect(workflow).toContain("run: bun run test");
  });

  it.each(["android", "ios"])(
    "matches the %s store build by native fingerprint and app version",
    (platform) => {
      expect(workflow).toContain(`platform: ${platform}`);
      expect(workflow).toContain(
        `fingerprint_hash: \${{ needs.fingerprint.outputs.${platform}_fingerprint_hash }}`,
      );
      expect(workflow).toContain("app_version: ${{ needs.validate.outputs.app_version }}");
      expect(workflow).toContain("distribution: store");
      expect(workflow).toContain("channel: production");
      expect(workflow).toContain("wait_for_in_progress: true");
    },
  );

  it.each(["android", "ios"])(
    "makes %s store releases and OTA updates mutually exclusive, including forced runs",
    (platform) => {
      expect(workflow).toContain(
        `if: \${{ !needs.get_${platform}_build.outputs.build_id || inputs.force_${platform}_store }}`,
      );
      expect(workflow).toContain(
        `if: \${{ needs.get_${platform}_build.outputs.build_id && !inputs.force_${platform}_store }}`,
      );
    },
  );

  it("uses the production submission profile for both stores", () => {
    expect(workflow).toContain("name: Submit Android to Play internal testing");
    expect(workflow).toContain("name: Submit iOS to TestFlight");
    expect(workflow.match(/profile: production/g)).toHaveLength(6);
  });
});
