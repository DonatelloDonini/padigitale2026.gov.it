"use client";

import classNames from "classnames/bind";
import {
  Alert,
  Button,
  CardBody,
  CardTitle,
  Col,
  Form,
  FormGroup,
  Input,
  Label,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Row,
  Section,
  TextArea,
} from "design-react-kit";
import { useState } from "react";
import styles from "./index.module.scss";

const cn = classNames.bind(styles);

type FormStatus = "idle" | "loading" | "success" | "error";

export function FormValutazione({ id }: { id: string }) {
  const [isOpen, toggleModal] = useState<boolean>(false);
  const [isUseful, setIsUseful] = useState<boolean | null>(null);
  const [commento, setCommento] = useState<string>("");
  const [status, setStatus] = useState<FormStatus>("idle");
  const [message, setMessage] = useState<string>("");

  const handleCommentoChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    // Limita a 500 caratteri
    if (value.length <= 500) {
      setCommento(value);
    }
  };

  const handleSubmit = async () => {
    setStatus("loading");
    setMessage("");

    try {
      const feedbackResponse = await fetch("/api/feedback/submit", {
        method: "POST",
        credentials: "omit",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          utile: isUseful,
          commento,
          link: id,
        }),
      });

      const feedbackData = await feedbackResponse.json();

      if (feedbackResponse.ok) {
        setStatus("success");
        setMessage("Grazie per il tuo feedback!");
        setCommento(""); // Reset del commento
        toggleModal(false); // Chiudi la modale
      } else {
        setStatus("error");
        setMessage(
          feedbackData.message || "Errore durante l'invio del feedback",
        );
      }
    } catch (error) {
      setStatus("error");
      console.error(error);
      setMessage("Errore di connessione. Riprova più tardi.");
    }
  };

  const resetForm = () => {
    setStatus("idle");
    setMessage("");
    setCommento("");
    setIsUseful(null);
    toggleModal(false);
  };

  return (
    <Section
      wrapperClassName="feedback primary-bg-a1 py-5 px-3 px-lg-0"
      className={cn("container-xxl px-md-4", "feedback-section")}
    >
      <Row>
        <Col xs={12} sm={10} md={8} lg={6} className="mx-auto">
          <div className="rounded shadow h-100 bg-white">
            <CardBody className="p-4 p-md-5">
              {status === "success" ? (
                <Alert color="success" fade={false} className="mb-0">
                  <h2 className="alert-heading h4">Feedback inviato!</h2>
                  <p>{message}</p>
                  <hr />
                  <Button color="primary" onClick={resetForm}>
                    Invia un altro feedback
                  </Button>
                </Alert>
              ) : (
                <>
                  <CardTitle tag="h2" id={id} className="h4 fw-semibold mb-0">
                    Ciao, questa pagina è stata utile?
                  </CardTitle>

                  <Form>
                    <fieldset className="mt-3 mt-md-3">
                      <legend className="visually-hidden">
                        Scegli la risposta:
                      </legend>
                      <FormGroup check inline>
                        <Input
                          id={`${id}-yes`}
                          name="valutazione"
                          type="radio"
                          onChange={() => setIsUseful(true)}
                        />
                        <Label check htmlFor={`${id}-yes`}>
                          Sì
                        </Label>
                      </FormGroup>
                      <FormGroup check inline>
                        <Input
                          id={`${id}-no`}
                          name="valutazione"
                          type="radio"
                          onChange={() => setIsUseful(false)}
                        />
                        <Label check htmlFor={`${id}-no`}>
                          No
                        </Label>
                      </FormGroup>
                    </fieldset>
                  </Form>
                  <Button
                    color="primary"
                    className="mt-4"
                    disabled={isUseful === null}
                    onClick={() => toggleModal(!isOpen)}
                  >
                    {/* "Invia" alone is too generic for assistive
                        technologies: name the button "Invia feedback". */}
                    Invia<span className="visually-hidden"> feedback</span>
                  </Button>
                </>
              )}
            </CardBody>
          </div>
        </Col>
      </Row>

      <Modal
        isOpen={isOpen}
        toggle={() => toggleModal(!isOpen)}
        labelledBy={`${id}-modal`}
      >
        <ModalHeader toggle={() => toggleModal(!isOpen)} id={`${id}-modal`}>
          {isUseful === true
            ? "Cosa hai apprezzato di più e cosa possiamo migliorare? (facoltativo)"
            : "Come possiamo migliorare questa pagina? (facoltativo)"}
        </ModalHeader>
        <ModalBody>
          {status === "error" && (
            <Alert color="danger" fade={false} className="mb-3">
              {message}
            </Alert>
          )}
          <Form>
            <TextArea
              id={`${id}-commento`}
              name="commento"
              placeholder="Scrivi qui il tuo commento"
              rows={3}
              maxLength={500}
              value={commento}
              onChange={handleCommentoChange}
            ></TextArea>
            <div className="d-flex justify-content-between align-items-center mt-2">
              <p className="text-muted mb-0">500 caratteri a disposizione</p>
              <p
                className={`${
                  commento.length > 400 ? "text-warning" : "text-muted"
                }`}
              >
                {commento.length}/500
              </p>
            </div>
          </Form>
        </ModalBody>
        <ModalFooter>
          <Button
            color="primary"
            onClick={handleSubmit}
            disabled={status === "loading"}
          >
            {status === "loading" ? (
              "Invio in corso..."
            ) : (
              <>
                Invia<span className="visually-hidden"> feedback</span>
              </>
            )}
          </Button>
        </ModalFooter>
      </Modal>
    </Section>
  );
}
