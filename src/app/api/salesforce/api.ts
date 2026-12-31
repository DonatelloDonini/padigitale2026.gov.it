import { connectToSalesforce } from "@/lib/salesforce-auth";
import type { ContentVersionPayload, InformazioneAvvisoPayload } from "./types";

const version = "v57.0";

type JsonValue =
  string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };

async function readSalesforceResponse(response: Response): Promise<JsonValue> {
  const responseText = await response.text();
  let responseData: JsonValue;
  try {
    responseData = JSON.parse(responseText);
  } catch (error) {
    console.log(error);
    responseData = null;
  }

  const firstResult: JsonValue | undefined = Array.isArray(responseData)
    ? responseData[0]
    : undefined;
  const hasErrors =
    typeof firstResult === "object" &&
    firstResult !== null &&
    "errors" in firstResult &&
    Array.isArray(firstResult.errors) &&
    firstResult.errors.length > 0;

  if (!response.ok || hasErrors) {
    throw new Error(
      `Errore nella richiesta a Salesforce: ${response.status} ${response.statusText}. Dettagli: ${responseText}`,
    );
  }

  return responseData;
}

export async function upsertFaqAggiornamenti(
  records: InformazioneAvvisoPayload[],
) {
  try {
    const connection = await connectToSalesforce();

    // Prepara il payload per la richiesta PATCH
    const payload = {
      allOrNone: false,
      records: records,
    };

    // Esegui la richiesta PATCH a Salesforce
    const response = await fetch(
      `${connection.instanceUrl}/services/data/${version}/composite/sobjects/Informazione_CMS_Avviso__c/External_ID__c`,
      {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${connection.accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      },
    );

    return await readSalesforceResponse(response);
  } catch (error) {
    console.error(
      "Errore durante l'aggiornamento dei record in Salesforce:",
      error,
    );
    throw new Error(
      `Errore nell' aggiornamento dei record in Salesforce: ${error}`,
    );
  }
}

export async function cancellazioneLineeGuidaFaqAggiornamenti(
  records: InformazioneAvvisoPayload[],
) {
  try {
    const connection = await connectToSalesforce();

    // Prepara il payload per la richiesta PATCH
    const payload = {
      allOrNone: false,
      records: records,
    };

    // Esegui la richiesta PATCH a Salesforce
    const response = await fetch(
      `${connection.instanceUrl}/services/data/${version}/composite/sobjects/Informazione_CMS_Avviso__c/External_ID__c`,
      {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${connection.accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      },
    );

    return await readSalesforceResponse(response);
  } catch (error) {
    console.error(
      "Errore durante la cancellazione dei record in Salesforce:",
      error,
    );
    throw new Error(
      `Errore nella cancellazione dei record in Salesforce: ${error}`,
    );
  }
}

export async function creazioneLineeGuida(record: ContentVersionPayload) {
  try {
    const connection = await connectToSalesforce();

    // Esegui la richiesta POST a Salesforce
    const response = await fetch(
      `${connection.instanceUrl}/services/data/${version}/sobjects/ContentVersion`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${connection.accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(record),
      },
    );

    return await readSalesforceResponse(response);
  } catch (error) {
    console.error(
      "Errore durante la creazione dei record in Salesforce:",
      error,
    );
    throw new Error(
      `Errore durante la creazione dei record in Salesforce: ${error}`,
    );
  }
}
