import { Connection } from "jsforce";
import type { PAdigitale2026 } from "./salesforce-schema";

export function getSalesforceConfig() {
  const {
    SF_LOGIN_URL: loginUrl,
    SF_CLIENT_ID: clientId,
    SF_CLIENT_SECRET: clientSecret,
  } = process.env;

  if (!loginUrl || !clientId || !clientSecret) {
    throw new Error("Configurazione OAuth Salesforce (SF_*) incompleta");
  }

  return { loginUrl, clientId, clientSecret };
}

/** Requests a new access token with the OAuth 2.0 Client Credentials Flow. */
function authorizeWithClientCredentials(
  connection: Connection<PAdigitale2026>,
) {
  return connection.authorize({ grant_type: "client_credentials" });
}

/**
 * Opens a Salesforce connection with the OAuth 2.0 Client Credentials Flow.
 *
 * `loginUrl` must be the org My Domain URL: login.salesforce.com and
 * test.salesforce.com do not support this flow.
 */
export async function connectToSalesforce(config = getSalesforceConfig()) {
  const { loginUrl, clientId, clientSecret } = config;
  const connection = new Connection<PAdigitale2026>({
    loginUrl,
    oauth2: { clientId, clientSecret },
    // The flow returns no refresh token: on expiry, request a new token.
    refreshFn: (conn, callback) => {
      authorizeWithClientCredentials(conn).then(
        () => callback(null, conn.accessToken ?? undefined),
        (error: Error) => callback(error),
      );
    },
  });

  await authorizeWithClientCredentials(connection);
  return connection;
}
