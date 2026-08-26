const required = ["SITE_URL", "VITE_CMP_SCRIPT_URL", "ADSENSE_PUBLISHER_ID", "ADSENSE_SELLER_ID"];
const missing = required.filter((name) => !process.env[name]);

if (missing.length) {
  console.error(`Production configuration is incomplete. Missing: ${missing.join(", ")}`);
  process.exit(1);
}

const siteUrl = new URL(process.env.SITE_URL);
if (!/^https:$/.test(siteUrl.protocol)) throw new Error("SITE_URL must use HTTPS in production.");
if (!process.env.VITE_CMP_SCRIPT_URL.startsWith("https://")) throw new Error("VITE_CMP_SCRIPT_URL must use HTTPS.");
if (!/^pub-/.test(process.env.ADSENSE_PUBLISHER_ID)) throw new Error("ADSENSE_PUBLISHER_ID must start with pub-.");
if (!/^f08c47fec0942fa0$|^[a-zA-Z0-9_-]+$/.test(process.env.ADSENSE_SELLER_ID)) throw new Error("ADSENSE_SELLER_ID must be a valid Google seller ID.");

console.log(`Production configuration looks structurally valid for ${siteUrl.origin}.`);
console.log("Next step: put the exact Google authorized seller line in public/ads.txt.");
