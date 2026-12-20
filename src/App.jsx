import { useEffect, useRef, useState } from "react";
import { createWorker } from "tesseract.js";

const copy = {
  es: {
    eyebrow: "MENOS TIEMPO PREPARANDO · MÁS TIEMPO ENSEÑANDO",
    title: "Tus fichas en papel, listas para editar.",
    intro: "Convierte una foto o un escaneo en texto editable. Revisa el resultado y descárgalo en segundos.",
    upload: "Elige una foto o arrastra un archivo aquí",
    formats: "JPG, PNG, WEBP o PDF convertido a imagen · El procesamiento ocurre en tu navegador",
    language: "Idioma de la ficha",
    spanish: "Español",
    english: "Inglés",
    both: "Español e inglés",
    scan: "Extraer texto",
    scanning: "Leyendo la ficha…",
    result: "Texto reconocido",
    placeholder: "Aquí aparecerá el texto. Puedes editarlo antes de descargarlo.",
    download: "Descargar .txt",
    clear: "Empezar otra ficha",
    privacy: "Tu imagen se procesa localmente en el navegador y no se sube a un servidor.",
    error: "No se pudo leer el archivo. Prueba con una imagen nítida en JPG o PNG.",
    empty: "Selecciona primero una imagen."
  },
  en: {
    eyebrow: "LESS PREP TIME · MORE TIME TEACHING",
    title: "Paper worksheets, ready to edit.",
    intro: "Turn a photo or scan into editable text. Review the result and download it in seconds.",
    upload: "Choose a photo or drop a file here",
    formats: "JPG, PNG, WEBP · Processing happens in your browser",
    language: "Worksheet language",
    spanish: "Spanish",
    english: "English",
    both: "Spanish and English",
    scan: "Extract text",
    scanning: "Reading worksheet…",
    result: "Recognized text",
    placeholder: "Your text will appear here. Edit it before downloading.",
    download: "Download .txt",
    clear: "Start another worksheet",
    privacy: "Your image is processed locally in the browser and is not uploaded.",
    error: "Could not read the file. Try a clear JPG or PNG image.",
    empty: "Choose an image first."
  }
};

export default function App() {
  const [language, setLanguage] = useState("spa");
  const [uiLanguage, setUiLanguage] = useState("es");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [text, setText] = useState("");
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const inputRef = useRef(null);
  const t = copy[uiLanguage];

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  function selectFile(next) {
    if (!next) return;
    if (!next.type.startsWith("image/")) {
      setError(t.error);
      return;
    }
    if (preview) URL.revokeObjectURL(preview);
    setFile(next);
    setPreview(URL.createObjectURL(next));
    setText("");
    setError("");
    setStatus("idle");
    setProgress(0);
  }

  async function extract() {
    if (!file) { setError(t.empty); return; }
    setStatus("working");
    setError("");
    setProgress(0);
    let worker;
    try {
      worker = await createWorker(language, 1, {
        logger: (message) => {
          if (message.status === "recognizing text") setProgress(Math.round(message.progress * 100));
        }
      });
      const result = await worker.recognize(file);
      setText(result.data.text.trim());
      setStatus("done");
    } catch {
      setError(t.error);
      setStatus("idle");
    } finally {
      if (worker) await worker.terminate();
    }
  }

  function download() {
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "ficha-editable.txt";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return <main>
    <header className="topbar">
      <a className="brand" href="#" aria-label="EduClass inicio"><span className="brand-mark">e</span> educlass</a>
      <div className="top-actions">
        <span className="private-tag"><span /> Privado por diseño</span>
        <button className="language-toggle" onClick={() => setUiLanguage(uiLanguage === "es" ? "en" : "es")}>{uiLanguage === "es" ? "EN" : "ES"}</button>
      </div>
    </header>

    <section className="hero">
      <div className="hero-copy">
        <div className="eyebrow"><span className="eyebrow-line" />{t.eyebrow}</div>
        <h1>{t.title}</h1>
        <p className="intro">{t.intro}</p>
      </div>

      <section className="tool-card" aria-label="Extractor de texto">
        <div className="tool-heading">
          <div className="tool-icon">Aa</div>
          <div><h2>Extractor de fichas</h2><p>OCR sencillo para materiales de clase</p></div>
        </div>
        <label className={`dropzone ${file ? "has-file" : ""}`}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => { event.preventDefault(); selectFile(event.dataTransfer.files?.[0]); }}>
          <input ref={inputRef} type="file" accept="image/*" onChange={(event) => selectFile(event.target.files?.[0])} />
          {preview ? <img className="preview" src={preview} alt="Vista previa de la ficha elegida" /> : <span className="upload-icon">↑</span>}
          <strong>{file ? file.name : t.upload}</strong>
          <span>{t.formats}</span>
        </label>
        <div className="controls">
          <label className="select-label">{t.language}
            <select value={language} onChange={(event) => setLanguage(event.target.value)} disabled={status === "working"}>
              <option value="spa">{t.spanish}</option>
              <option value="eng">{t.english}</option>
              <option value="spa+eng">{t.both}</option>
            </select>
          </label>
          <button className="primary-button" onClick={extract} disabled={status === "working"}>
            {status === "working" ? `${t.scanning} ${progress}%` : t.scan}
          </button>
        </div>
        {status === "working" && <div className="progress-track"><span style={{ width: `${progress}%` }} /></div>}
        {error && <p className="error-message" role="alert">{error}</p>}
        {text && <div className="result-area">
          <label htmlFor="recognized-text">{t.result}</label>
          <textarea id="recognized-text" value={text} onChange={(event) => setText(event.target.value)} />
          <div className="result-actions">
            <button className="secondary-button" onClick={() => { setFile(null); setPreview(""); setText(""); setStatus("idle"); if (inputRef.current) inputRef.current.value = ""; }}>{t.clear}</button>
            <button className="primary-button small" onClick={download}>{t.download}</button>
          </div>
        </div>}
        <p className="privacy-note"><span>✓</span>{t.privacy}</p>
      </section>
      <div className="hero-decoration decoration-one" />
      <div className="hero-decoration decoration-two" />
    </section>

    <section className="benefits">
      <div><span className="benefit-number">01</span><h3>Fotografía</h3><p>Usa la cámara o sube una imagen de la ficha.</p></div>
      <div><span className="benefit-number">02</span><h3>Revisa</h3><p>Corrige el texto reconocido en el editor.</p></div>
      <div><span className="benefit-number">03</span><h3>Descarga</h3><p>Guarda una copia editable para preparar tu clase.</p></div>
    </section>
    <footer><a className="brand footer-brand" href="#"><span className="brand-mark">e</span> educlass</a><span>Una herramienta gratuita para preparar materiales de clase.</span></footer>
  </main>;
}
