"use client";

import classNames from "classnames/bind";
import {
  Alert,
  Button,
  Col,
  Form,
  Input,
  Row,
  Select,
  TextArea,
} from "design-react-kit";
import Link from "next/link";
import Script from "next/script";
import { type SubmitEvent, useCallback, useRef, useState } from "react";
import { z } from "zod";
import type { FormAssistanceRecord } from "@/graphql/generated";
import styles from "./index.module.scss";
import { mapFormDataToSalesforce } from "./salesforce-field-mapping";

const cn = classNames.bind(styles);

type FormStatus = "idle" | "loading" | "success" | "error";

const OBJECT_MAX_LENGTH = 150;
const DESCRIPTION_MAX_LENGTH = 32000;
const RECAPTCHA_SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_V2_SITE_KEY ?? "";
const RECAPTCHA_SCRIPT_URL =
  "https://www.google.com/recaptcha/api.js?render=explicit";
const EMAIL_SCHEMA = z.email();
const PHONE_SCHEMA = z
  .string()
  .trim()
  .refine((value) => {
    const digits = value.replace(/\D/g, "");

    return (
      /^\+?[\d\s()./-]+$/.test(value) &&
      digits.length >= 6 &&
      digits.length <= 15
    );
  });

interface ReCaptcha {
  ready(callback: () => void): void;
  render(
    container: HTMLElement,
    parameters: {
      sitekey: string;
      size?: "normal" | "compact";
      callback?: (token: string) => void;
      "expired-callback"?: () => void;
    },
  ): number;
  reset(widgetId?: number): void;
}

declare global {
  interface Window {
    grecaptcha?: ReCaptcha;
  }
}

function FormAssistenzaContent({
  props,
  instance,
}: {
  props: FormAssistanceRecord;
  instance: ReCaptcha | null;
}) {
  const { id } = props;
  const recaptchaWidgetId = useRef<number | null>(null);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [formState, setFormState] = useState({
    applicant: "",
    address: "",
    phone: "",
    subject: "",
    object: "",
    description: "",
    notice: "",
  });

  const [status, setStatus] = useState<FormStatus>("idle");
  const [message, setMessage] = useState("");
  const isEmailValid = EMAIL_SCHEMA.safeParse(formState.address).success;
  const showEmailError = formState.address.length > 0 && !isEmailValid;
  const isPhoneValid =
    formState.phone.length === 0 ||
    PHONE_SCHEMA.safeParse(formState.phone).success;
  const showPhoneError = formState.phone.length > 0 && !isPhoneValid;

  const renderRecaptcha = useCallback(
    (container: HTMLDivElement | null) => {
      if (!container || !instance || !RECAPTCHA_SITE_KEY) return;

      const widget = document.createElement("div");
      container.appendChild(widget);
      const updateToken = (token: string | null) => {
        if (widget.isConnected) setCaptchaToken(token);
      };
      const widgetId = instance.render(widget, {
        sitekey: RECAPTCHA_SITE_KEY,
        size: "normal",
        callback: updateToken,
        "expired-callback": () => updateToken(null),
      });
      recaptchaWidgetId.current = widgetId;

      return () => {
        recaptchaWidgetId.current = null;
        instance.reset(widgetId);
        widget.remove();
      };
    },
    [instance],
  );

  // Logica per abilitare il bottone
  const isFormValid = () => {
    const requiredFields = [
      formState.address,
      formState.applicant,
      formState.subject,
      formState.object,
      formState.description,
      formState.notice,
    ];

    // Controlla che tutti i campi obbligatori siano compilati
    const allFieldsFilled = requiredFields.every(
      (field) => field && field.length > 0,
    );

    // Controlla che Oggetto non superi i OBJECT_MAX_LENGTH caratteri
    const objectValid = formState.object.length <= OBJECT_MAX_LENGTH;

    // Controlla che Richiesta non superi i DESCRIPTION_MAX_LENGTH caratteri
    const descriptionValid =
      formState.description.length <= DESCRIPTION_MAX_LENGTH;

    return (
      allFieldsFilled &&
      isEmailValid &&
      isPhoneValid &&
      descriptionValid &&
      objectValid
    );
  };

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "loading" || !isFormValid() || !captchaToken) return;

    setStatus("loading");
    setMessage("");

    try {
      // Prepara i dati del form per Salesforce usando la mappatura dinamica
      const mappedFields = mapFormDataToSalesforce({
        applicant: formState.applicant,
        address: formState.address,
        phone: formState.phone,
        subject: formState.subject,
        object: formState.object,
        description: formState.description,
        notice: formState.notice,
      });

      const formData = {
        orgid: "00D7Q000001NvsR",
        external: "1",
        origin: "Area pubblica",
        recordType: "0127Q0000001c35",
        priority: "Medium",
        ...mappedFields,
        "g-recaptcha-response": captchaToken,
        captcha_settings: JSON.stringify({
          keyname: "reCAPTCHA_prod",
          fallback: true,
          orgId: "00D7Q000001NvsR",
          ts: Date.now().toString(),
        }),
        debug: "1",
        submit: "INVIA",
      };

      // Chiama Salesforce tramite API route
      const response = await fetch("/api/salesforce/assistenza", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (result.success) {
        setStatus("success");
        setMessage(
          "Abbiamo ricevuto la tua richiesta di assistenza su PA digitale 2026. Riceverai una risposta al più presto ai contatti indicati.",
        );
        // Reset del form
        setFormState({
          applicant: "",
          address: "",
          phone: "",
          subject: "",
          object: "",
          description: "",
          notice: "",
        });
      } else {
        setStatus("error");
        setMessage("Errore durante l'invio del form");
      }
    } catch (error) {
      setStatus("error");
      console.error(error);
      setMessage("Errore di connessione o reCAPTCHA. Riprova più tardi.");
    } finally {
      setCaptchaToken(null);
      if (recaptchaWidgetId.current !== null) {
        instance?.reset(recaptchaWidgetId.current);
      }
    }
  };

  const resetForm = () => {
    setStatus("idle");
    setMessage("");
  };

  const handleObjectChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    // Limita a 300 caratteri
    if (value.length <= 300) {
      setFormState({
        ...formState,
        object: value,
      });
    }
  };

  const handleDescriptionChange = (
    e: React.ChangeEvent<HTMLTextAreaElement>,
  ) => {
    const value = e.target.value;
    // Limita a DESCRIPTION_MAX_LENGTH caratteri
    if (value.length <= DESCRIPTION_MAX_LENGTH) {
      setFormState({
        ...formState,
        description: value,
      });
    }
  };

  // Mostra messaggio di successo
  if (status === "success") {
    return (
      <div className={cn("wrapper", "container-xxl px-md-4 py-5 my-5 mx-auto")}>
        <h2 className="mb-5">Lascia i tuoi dati per essere contattato</h2>
        <div className="row">
          <div className="col-12 col-md-10">
            <Alert color="success" fade={false}>
              <h3 className="alert-heading h4">
                Richiesta di assistenza inviata
              </h3>
              <p>{message}</p>
              <hr />
              <Button color="primary" onClick={resetForm}>
                Invia una nuova richiesta
              </Button>
            </Alert>
          </div>
        </div>
      </div>
    );
  }

  return (
    <section
      className={cn("wrapper", "container-xxl px-md-4 py-5 my-5 mx-auto")}
      aria-labelledby={id}
    >
      <h2 className="mb-5" id={id}>
        Lascia i tuoi dati per essere contattato
      </h2>
      <div className="row">
        <div className="col-12 col-md-10">
          <p className="text-muted">I campi con asterisco sono obbligatori</p>

          {status === "error" && (
            <Alert color="danger" fade={false} className="mt-3">
              {message}
            </Alert>
          )}
          <Form onSubmit={handleSubmit}>
            <Row className="mt-5">
              <Col md="6">
                <Select
                  id="applicant-select"
                  label="Richiedente*"
                  value={formState.applicant}
                  required
                  onChange={(value) => {
                    setFormState({
                      ...formState,
                      applicant: value,
                    });
                  }}
                >
                  <option label="Seleziona un richiedente"></option>
                  <option label="Pubblica Amministrazione">
                    Pubblica Amministrazione
                  </option>
                  <option label="Fornitore">Fornitore</option>
                </Select>
              </Col>
            </Row>

            <Row className="mt-5">
              <Col md="6">
                <Input
                  id="address"
                  name="address"
                  label="Email*"
                  placeholder="Inserisci un indirizzo email"
                  type="email"
                  value={formState.address}
                  required
                  valid={showEmailError ? false : undefined}
                  validationText={
                    showEmailError ? "Formato email non valido" : undefined
                  }
                  wrapperClassName={cn("field-validation")}
                  aria-invalid={showEmailError}
                  onChange={(e) => {
                    setFormState({
                      ...formState,
                      address: e.target.value,
                    });
                  }}
                />
              </Col>
              <Col md="6">
                <Input
                  id="phone"
                  name="phone"
                  label="Telefono"
                  placeholder="Inserisci un numero di telefono"
                  type="tel"
                  value={formState.phone}
                  valid={showPhoneError ? false : undefined}
                  validationText={
                    showPhoneError
                      ? "Formato numero di telefono non valido"
                      : undefined
                  }
                  wrapperClassName={cn("field-validation")}
                  aria-invalid={showPhoneError}
                  onChange={(e) => {
                    setFormState({
                      ...formState,
                      phone: e.target.value,
                    });
                  }}
                />
              </Col>
            </Row>

            <Row className="mt-5">
              <Col md="6">
                <Select
                  id="subject-select"
                  label="Argomento*"
                  value={formState.subject}
                  required
                  onChange={(value) => {
                    setFormState({
                      ...formState,
                      subject: value,
                    });
                  }}
                >
                  <option label="Seleziona un argomento"></option>
                  <option label="Amministrazione">Amministrazione</option>
                  <option label="Implementazione e sviluppo progetto">
                    Implementazione e sviluppo progetto
                  </option>
                  <option label="Adempimenti e questionari">
                    Adempimenti e questionari
                  </option>
                  <option label="Malfunzionamento piattaforma">
                    Malfunzionamento piattaforma
                  </option>
                  <option label="Processo di adesione e monitoraggio">
                    Processo di adesione e monitoraggio
                  </option>
                  <option label="Open source">Open source</option>
                  <option label="Altro">Altro</option>
                </Select>
              </Col>
              <Col md="6" className="mt-5 mt-md-0">
                <Select
                  id="notice-select"
                  label="Avviso*"
                  value={formState.notice}
                  required
                  onChange={(value) => {
                    setFormState({
                      ...formState,
                      notice: value,
                    });
                  }}
                >
                  <option label="Seleziona un avviso"></option>
                  <option label="Nessuno">Nessuno</option>
                  <option label="1.1 Infrastrutture digitali">
                    1.1 Infrastrutture digitali (Altre PAC)
                  </option>
                  <option label="1.2 Abilitazione Cloud">
                    1.2 Abilitazione e facilitazione migrazione al Cloud
                  </option>
                  <option label="1.1 e 1.2 Multimisura ASL/AO">
                    1.1 e 1.2 Multimisura (ASL/AO)
                  </option>
                  <option label="1.3.1 ANNCSU">1.3.1 ANNCSU</option>
                  <option label="1.3.1 PDND">1.3.1 PDND</option>
                  <option label="1.4.1 Esperienza dei servizi pubblici">
                    1.4.1 Esperienza dei servizi pubblici
                  </option>
                  <option label="1.4.3 Adozione app IO">
                    1.4.3 Adozione appIO
                  </option>
                  <option label="1.4.3 Adozione pagoPA">
                    1.4.3 Adozione pagoPA
                  </option>
                  <option label="1.4.4 Adozione SPID e CIE">
                    1.4.4 Adozione identità digitale
                  </option>
                  <option label="1.4.4 Adozione ANSC (ANPR)">
                    1.4.4 Adozione ANPR ANSC
                  </option>
                  <option label="1.4.5 Digitalizzazione avvisi pubblici">
                    1.4.5 Digitalizzazione degli avvisi pubblici
                  </option>
                  <option label="2.2.3 Digitalizzazione SUAP e SUE">
                    2.2.3 Digitalizzazione delle procedure SUAP e SUE
                  </option>
                  <option label="2.3.2 SIGP">2.3.2 SIGP</option>
                </Select>
              </Col>
            </Row>

            <Row className="mt-5">
              <Col md="12">
                <TextArea
                  id="object"
                  name="object"
                  label="Oggetto*"
                  placeholder="Inserisci l'oggetto della richiesta"
                  rows={2}
                  maxLength={OBJECT_MAX_LENGTH}
                  value={formState.object}
                  onChange={handleObjectChange}
                  wrapperClassName="mb-0"
                />
                <div className="d-flex justify-content-between align-items-center mt-2">
                  <p className="text-muted mb-0">
                    {OBJECT_MAX_LENGTH} caratteri a disposizione
                  </p>
                  <p
                    className={`${
                      formState.object.length > (OBJECT_MAX_LENGTH - 50)
                        ? "text-warning"
                        : "text-muted"
                    }`}
                  >
                    {formState.object.length}/{OBJECT_MAX_LENGTH}
                  </p>
                </div>
              </Col>
            </Row>

            <Row className="mt-5">
              <Col md="12">
                <TextArea
                  id="description"
                  name="description"
                  label="Richiesta*"
                  placeholder="Inserisci i dettagli della richiesta"
                  required
                  rows={5}
                  maxLength={DESCRIPTION_MAX_LENGTH}
                  value={formState.description}
                  onChange={handleDescriptionChange}
                  wrapperClassName="mb-0"
                />
                <div className="d-flex justify-content-between align-items-center mt-2">
                  <p className="text-muted mb-0">
                    {DESCRIPTION_MAX_LENGTH} caratteri a disposizione
                  </p>
                  <p
                    className={`${
                      formState.description.length >
                      (DESCRIPTION_MAX_LENGTH - 50)
                        ? "text-warning"
                        : "text-muted"
                    }`}
                  >
                    {formState.description.length}/{DESCRIPTION_MAX_LENGTH}
                  </p>
                </div>
              </Col>
            </Row>

            <Row className="mt-5">
              <Col md="12">
                <div ref={renderRecaptcha} />
              </Col>
            </Row>

            <p className="text-muted mt-5">
              Cliccando su &quot;Invia richiesta&quot; dichiaro di aver letto e
              compreso{" "}
              <Link prefetch={false} href="/informativa-privacy">
                l&apos;informativa privacy
              </Link>
              .
            </p>

            <Row className="mt-4">
              <Col sm="auto">
                <Button
                  color="primary"
                  type="submit"
                  disabled={
                    status === "loading" || !isFormValid() || !captchaToken
                  }
                >
                  {status === "loading"
                    ? "Invio in corso..."
                    : "Invia Richiesta"}
                </Button>
              </Col>
            </Row>
          </Form>
        </div>
      </div>
    </section>
  );
}

export function FormAssistenza({ props }: { props: FormAssistanceRecord }) {
  const [instance, setInstance] = useState<ReCaptcha | null>(null);

  // Load the reCAPTCHA script once per document and keep it across client
  // navigations: removing and re-injecting it leaves a stale `grecaptcha`
  // whose `render` throws on the reset `___grecaptcha_cfg`.
  const handleScriptReady = useCallback(() => {
    const grecaptcha = window.grecaptcha;
    grecaptcha?.ready(() => setInstance(grecaptcha));
  }, []);

  return (
    <>
      <Script src={RECAPTCHA_SCRIPT_URL} onReady={handleScriptReady} />
      <FormAssistenzaContent props={props} instance={instance} />
    </>
  );
}
