#!/usr/bin/env node
import { pathToFileURL } from "node:url";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import {
  ABOUT,
  CONTACT,
  HOW_IT_WORKS,
  LINKS,
  LOCK_INFO,
  PRICING,
  RECEIPTS_BRANDING,
  formatFaqAnswer,
} from "./content.js";
import { checkAllHealth, formatHealthReport } from "./health.js";

const SERVER_NAME = "cryptbrew-mcp";
const SERVER_VERSION = "1.0.0";

function textResult(text: string) {
  return { content: [{ type: "text" as const, text }] };
}

export function createServer(): McpServer {
  const server = new McpServer({
    name: SERVER_NAME,
    version: SERVER_VERSION,
  });

  server.registerTool(
    "cryptbrew_about",
    {
      description:
        "Overview of Cryptbrew: business Bitcoin invoicing and tax-ready payment tracking for SMBs.",
    },
    async () => textResult(ABOUT),
  );

  server.registerTool(
    "cryptbrew_pricing",
    {
      description:
        "Cryptbrew invoicing fees only: payment fee (1% min 10 sats) and free iOS app. Not CryptBrew Lock — use cryptbrew_lock_info for Lock.",
    },
    async () => textResult(PRICING),
  );

  server.registerTool(
    "cryptbrew_links",
    {
      description:
        "Official Cryptbrew invoicing URLs: website, help, support, downloads, llms.txt, API, App Store, health.",
    },
    async () => textResult(LINKS),
  );

  server.registerTool(
    "cryptbrew_how_it_works",
    {
      description:
        "Explain how Cryptbrew invoicing, payment forwarding, and non-custody model work.",
    },
    async () => textResult(HOW_IT_WORKS),
  );

  server.registerTool(
    "cryptbrew_lock_info",
    {
      description:
        "CryptBrew Lock only (separate Mac app): brew tap cryptbrew/tap; brew install --cask cryptbrew-lock; Touch ID; $9.99. Not the invoicing 1% fee.",
    },
    async () => textResult(LOCK_INFO),
  );

  server.registerTool(
    "cryptbrew_faq",
    {
      description:
        "Answer a Cryptbrew invoicing/product FAQ. For CryptBrew Lock-only questions prefer cryptbrew_lock_info.",
      inputSchema: {
        question: z
          .string()
          .describe("Natural-language product question about Cryptbrew"),
      },
    },
    async ({ question }) => textResult(formatFaqAnswer(question)),
  );

  server.registerTool(
    "cryptbrew_health",
    {
      description:
        "Fetch live Cryptbrew API health from /payments/health and /health.",
    },
    async () => {
      const results = await checkAllHealth();
      return textResult(formatHealthReport(results));
    },
  );

  server.registerTool(
    "cryptbrew_receipts_branding",
    {
      description:
        "Cryptbrew merchant receipts and store branding: email receipts, store logo (small-business accounts), payout-sent email destination, invoice cancel and 48h invoice / altcoin swap timing.",
    },
    async () => textResult(RECEIPTS_BRANDING),
  );

  server.registerTool(
    "cryptbrew_contact",
    {
      description:
        "Cryptbrew support and contact channels: email, WhatsApp, setup visits, help pages.",
    },
    async () => textResult(CONTACT),
  );

  return server;
}

async function main(): Promise<void> {
  const server = createServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error(`${SERVER_NAME} v${SERVER_VERSION} running on stdio`);
}

const isDirectRun =
  typeof process.argv[1] === "string" &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectRun) {
  main().catch((err) => {
    console.error("Fatal:", err);
    process.exit(1);
  });
}
