import AlphaLensWorkspace from "@/components/AlphaLensWorkspace";
import { getIntegrationStatus } from "@/lib/pipeline";
import { SAMPLE_SCENARIOS } from "@/lib/samples";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const integrations = getIntegrationStatus();
  return <AlphaLensWorkspace initialSamples={SAMPLE_SCENARIOS} integrations={integrations} />;
}
