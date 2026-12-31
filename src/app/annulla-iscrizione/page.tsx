"use client";

import { Alert, Button, Spinner } from "design-react-kit";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

type Status = "confirm" | "loading" | "success" | "error";

function AnnullaIscrizioneContent() {
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<Status>("confirm");
  const [message, setMessage] = useState("");

  const address = searchParams.get("address");
  const uuid = searchParams.get("uuid");

  useEffect(() => {
    if (!address || !uuid) {
      setStatus("error");
      setMessage("Parametri mancanti per l'annullamento dell'iscrizione.");
    }
  }, [address, uuid]);

  const handleUnsubscribe = async () => {
    if (!address || !uuid) return;

    setStatus("loading");

    try {
      const response = await fetch(
        `/api/newsletter/unsubscribe?${new URLSearchParams({ address, uuid })}`,
      );
      const data = await response.json();

      if (response.ok) {
        setStatus("success");
        setMessage(
          "Hai annullato l'iscrizione: non riceverai ulteriori comunicazioni o aggiornamenti da PA Digitale 2026.",
        );
      } else {
        setStatus("error");
        setMessage(data.message || "Errore durante la disiscrizione.");
      }
    } catch {
      setStatus("error");
      setMessage("Errore di connessione. Riprova più tardi.");
    }
  };

  // Pagina di conferma
  if (status === "confirm") {
    return (
      <div className="container-xxl px-md-4 py-5 my-5 mx-auto">
        <div className="row justify-content-center">
          <div className="col-md-8">
            <Alert color="warning" fade={false}>
              <h1 className="alert-heading h4">
                Annullare l&apos;iscrizione agli aggiornamenti?
              </h1>
              <p>
                Annullando l&apos;iscrizione non riceverai ulteriori
                comunicazioni o aggiornamenti da PA Digitale 2026.
              </p>
              <p className="mb-0">
                Oppure torna alla home e continua a ricevere le nostre
                newsletter.
              </p>
              <hr />
              <div className="d-flex gap-3">
                <Button color="danger" onClick={handleUnsubscribe}>
                  Annulla iscrizione
                </Button>
                <Link href="/">
                  <Button color="secondary" outline>
                    Torna alla home
                  </Button>
                </Link>
              </div>
            </Alert>
          </div>
        </div>
      </div>
    );
  }

  // Loading state
  if (status === "loading") {
    return (
      <div className="container-xxl px-md-4 py-5 my-5 mx-auto">
        <div className="row justify-content-center">
          <div className="col-md-8 text-center">
            <Spinner active small />
            <span className="visually-hidden">Annullamento in corso...</span>
            <p className="mt-3">Annullamento in corso...</p>
          </div>
        </div>
      </div>
    );
  }

  // Success/Error state
  return (
    <div className="container-xxl px-md-4 py-5 my-5 mx-auto">
      <div className="row justify-content-center">
        <div className="col-md-8">
          {status === "success" ? (
            <Alert color="success" fade={false}>
              <h1 className="alert-heading h4">
                Iscrizione aggiornamenti annullata
              </h1>
              <p>{message}</p>
              <hr />
              <p className="mb-0">
                Se cambi idea, puoi sempre iscriverti di nuovo.
              </p>
              <div className="mt-3">
                <Link href="/">
                  <Button color="primary">Torna alla home</Button>
                </Link>
              </div>
            </Alert>
          ) : (
            <Alert color="danger" fade={false}>
              <h1 className="alert-heading h4">
                Errore durante la disiscrizione
              </h1>
              <p>{message}</p>
              <hr />
              <p className="mb-0">
                Se il problema persiste, contatta il supporto tecnico.
              </p>
              <div className="mt-3">
                <Link href="/">
                  <Button color="primary">Torna alla home</Button>
                </Link>
              </div>
            </Alert>
          )}
        </div>
      </div>
    </div>
  );
}

function LoadingFallback() {
  return (
    <div className="container-xxl px-md-4 py-5 my-5 mx-auto">
      <div className="row justify-content-center">
        <div className="col-md-8 text-center">
          <Spinner active small />
          <span className="visually-hidden">Caricamento...</span>
          <p className="mt-3">Caricamento...</p>
        </div>
      </div>
    </div>
  );
}

export default function AnnullaIscrizionePage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <AnnullaIscrizioneContent />
    </Suspense>
  );
}
