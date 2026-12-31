"use client";

import {
  AcceptOverlay,
  VideoPlayer as BootstrapVideoPlayer,
} from "bootstrap-italia";
import { Col, Container, Row, Section, Spinner } from "design-react-kit";
import { useEffect, useRef, useState } from "react";
import type { VideoPlayerRecord } from "@/graphql/generated";
import "./VideoPlayer.scss";

// Bootstrap Italia's Italian dictionary leaves some labels in English
// ("Play" among them). It is passed as a player option, so it takes
// precedence over videojs.addLanguage(): patch the player's own copy.
const IT_OVERRIDES: Record<string, string> = {
  Play: "Riproduci",
  Replay: "Riproduci di nuovo",
  "Seek to live, currently behind live":
    "Vai alla diretta, attualmente in differita",
  "Seek to live, currently playing live":
    "Vai alla diretta, attualmente in diretta",
  "This is a modal window.": "Questa è una finestra di dialogo.",
};

export function VideoPlayer({ props }: { props: VideoPlayerRecord }) {
  const { id, title, videoSources, poster, transcription, transcriptionLabel } =
    props;
  const [isClient, setIsClient] = useState(false);
  const [isAccordionOpen, setIsAccordionOpen] = useState(false);
  // YouTube videos stay behind the consent overlay until it is accepted.
  const [hasConsent, setHasConsent] = useState(false);
  const playerRef = useRef<HTMLDivElement>(null);
  const instanceRef = useRef<BootstrapVideoPlayer>(null);
  const consentRef = useRef<HTMLButtonElement>(null);
  const youtubeUrl = videoSources?.find(
    ({ sourceSrc }) =>
      sourceSrc?.includes("youtube.com") ||
      sourceSrc?.includes("youtu.be") ||
      sourceSrc?.includes("youtube-nocookie.com"),
  )?.sourceSrc;

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    const container = playerRef.current;
    if (!isClient || !container) return;

    // Video.js owns the video element and removes it when the player is disposed.
    const video = document.createElement("video");
    video.id = `vid-${id}`;
    video.controls = true;

    if (youtubeUrl) {
      video.width = 640;
      video.height = 264;
    } else {
      video.poster = poster?.url || "";
      for (const source of videoSources || []) {
        const element = document.createElement("source");
        element.src = source.sourceSrc || "";
        element.type = source.sourceType || "";
        video.appendChild(element);
      }
    }

    container.appendChild(video);
    const instance = new BootstrapVideoPlayer(video);
    const player = instance.player;
    instanceRef.current = instance;

    const languages = player.languages_ as Record<
      string,
      Record<string, string>
    >;
    languages.it = { ...languages.it, ...IT_OVERRIDES };
    // Components refresh their labels on languagechange.
    player.trigger("languagechange");

    // Video.js makes every player a "region" landmark named "Lettore video":
    // with several players on a page the landmarks are indistinguishable (axe
    // landmark-unique). Expose the player as a named group instead.
    const playerEl = player.el();
    playerEl.setAttribute("role", "group");
    if (title?.trim()) {
      playerEl.setAttribute("aria-label", `Lettore video: ${title.trim()}`);
    }

    return () => {
      instanceRef.current = null;
      instance.dispose();
      player.dispose();
    };
  }, [id, isClient, poster?.url, title, videoSources, youtubeUrl]);

  useEffect(() => {
    const button = consentRef.current;
    if (!isClient || !button || !youtubeUrl) return;

    let consent: AcceptOverlay | undefined;
    const loadYouTubeVideo = () => {
      setHasConsent(true);
      instanceRef.current?.setYouTubeVideo(youtubeUrl);
    };

    // Keep the overlay's native click listener out of React's effect replay.
    const frame = requestAnimationFrame(() => {
      consent = new AcceptOverlay(button, { service: "youtube.com" });
      button.addEventListener("click", loadYouTubeVideo);
    });

    return () => {
      cancelAnimationFrame(frame);
      button.removeEventListener("click", loadYouTubeVideo);
      consent?.dispose();
    };
  }, [isClient, youtubeUrl]);

  const handleAccordionClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    setIsAccordionOpen(!isAccordionOpen);
  };

  const transcriptionAccordion = transcriptionLabel && transcription && (
    <div className="vjs-transcription accordion">
      <div className="accordion-item">
        <h2 className="accordion-header" id={`transcription-head-${id}`}>
          <button
            className={`accordion-button ${
              !isAccordionOpen ? "collapsed" : ""
            }`}
            type="button"
            onClick={handleAccordionClick}
            aria-expanded={isAccordionOpen}
            aria-controls={`transcription-${id}`}
          >
            {transcriptionLabel}
          </button>
        </h2>
        <section
          id={`transcription-${id}`}
          className={`accordion-collapse collapse ${
            isAccordionOpen ? "show" : ""
          }`}
          aria-labelledby={`transcription-head-${id}`}
        >
          <div className="accordion-body">{transcription}</div>
        </section>
      </div>
    </div>
  );

  // YouTube player behind the consent overlay. The transcription stays outside the overlay: it is the text alternative
  // to the video and must be usable without accepting YouTube cookies.
  const renderYouTubePlayer = () => {
    return (
      <>
        <div className="acceptoverlayable" key={youtubeUrl}>
          <div className="acceptoverlay acceptoverlay-primary fade show">
            <div className="acceptoverlay-inner">
              <div className="acceptoverlay-icon">
                <svg className="icon icon-xl" aria-hidden="true">
                  <use href="/bootstrap-italia/dist/svg/sprites.svg#it-video"></use>
                </svg>
              </div>
              <p>
                Accetta i cookie di YouTube per vedere il video. Puoi gestire le
                preferenze nella{" "}
                <a href="/informativa-privacy" className="text-white">
                  cookie policy
                </a>
                .
              </p>
              <div className="acceptoverlay-buttons bg-dark">
                <button
                  type="button"
                  className="btn btn-primary"
                  ref={consentRef}
                >
                  Accetta
                </button>
                <div className="form-check">
                  <input
                    id={`chk-remember-${id}`}
                    type="checkbox"
                    data-bs-accept-remember
                  />
                  <label htmlFor={`chk-remember-${id}`}>
                    Ricorda per tutti i video
                  </label>
                </div>
              </div>
            </div>
          </div>
          {/* Until consent the controls are covered by the overlay: keep them
            out of the keyboard and assistive technology navigation. */}
          <div ref={playerRef} inert={!hasConsent} />
        </div>
        {transcriptionAccordion}
      </>
    );
  };

  return (
    <Section wrapperClassName={"p-0"}>
      <Container>
        <Row>
          <Col>
            {isClient ? (
              youtubeUrl ? (
                renderYouTubePlayer()
              ) : (
                <>
                  <div ref={playerRef} />
                  {transcriptionAccordion}
                </>
              )
            ) : (
              <div
                className="d-flex justify-content-center align-items-center"
                style={{ minHeight: "300px" }}
              >
                <Spinner active small />
                <span className="visually-hidden">Caricamento video...</span>
              </div>
            )}
          </Col>
        </Row>
      </Container>
    </Section>
  );
}
