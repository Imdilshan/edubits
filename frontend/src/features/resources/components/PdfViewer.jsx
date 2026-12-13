import { useState, useCallback, useEffect, useRef } from "react";
import { ArrowLeftRight, X, Download, Maximize2, Minimize2 } from "lucide-react";
import "./PdfViewer.css";

const getAttachmentUrl = (sourceUrl) =>
  sourceUrl?.replace("/upload/", "/upload/fl_attachment/") || sourceUrl;

export default function PdfViewer({
  isOpen,
  onClose,
  url,
  title,
  variant,
  onToggleVariant,
  linkedUrl,
}) {
  const [error, setError] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const handleDownload = useCallback(() => {
    const a = document.createElement("a");
    a.href = getAttachmentUrl(url);
    a.download = `${title || "document"}.pdf`;
    a.click();
  }, [url, title]);

  const dialog = useRef(null);
  useEffect(() => {
    if (!isOpen) return;
    const panel = dialog.current;
    panel.showModal();
    return () => panel.close();
  }, [isOpen]);

  if (!isOpen) return null;

  const nextVariant = variant === "questions" ? "Solution" : "Questions";
  return (
    <dialog
      ref={dialog}
      className={`pdf-viewer-panel${isFullscreen ? " fullscreen" : ""}`}
      aria-label={title || "PDF preview"}
      onCancel={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="pdf-viewer-header">
        <div className="pdf-viewer-title">
          <span title={title}>{title || "PDF"}</span>
          {variant && (
            <span className={`pdf-variant-badge ${variant}`}>{variant}</span>
          )}
        </div>
        <div className="pdf-viewer-actions">
          {linkedUrl && onToggleVariant && (
            <button
              className="pdf-action-btn"
              onClick={() => { setError(null); onToggleVariant(); }}
              aria-label={`Switch to ${nextVariant}`}
            >
              <ArrowLeftRight size={16} /> <span>{nextVariant}</span>
            </button>
          )}
          <button className="pdf-action-btn" onClick={handleDownload} title="Download" aria-label="Download PDF">
            <Download size={16} />
          </button>
          <button
            className="pdf-action-btn"
            onClick={() => setIsFullscreen(!isFullscreen)}
            aria-pressed={isFullscreen}
            title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
          >
            {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>
          <button className="pdf-action-btn pdf-close-btn" onClick={onClose} title="Close" aria-label="Close PDF">
            <X size={18} />
          </button>
        </div>
      </div>

      {error && (
        <div className="pdf-viewer-error">
          <p>Failed to load PDF: {error}</p>
          <button type="button" onClick={() => setError(null)}>Retry</button>
          <a href={getAttachmentUrl(url)} download={`${title || "document"}.pdf`}>
            Download PDF
          </a>
        </div>
      )}

      {!error && (
        <div className="pdf-viewer-content">
          <iframe
            key={url}
            title={`${title || "PDF"} preview`}
            src={url}
            className="pdf-viewer-frame"
            onError={() => setError("The browser could not display this PDF.")}
          />
        </div>
      )}
    </dialog>
  );
}
