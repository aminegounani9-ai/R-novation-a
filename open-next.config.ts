import { defineCloudflareConfig } from '@opennextjs/cloudflare';

// Pas de cache de pages : toutes les pages sont rendues à la demande.
export default defineCloudflareConfig();
