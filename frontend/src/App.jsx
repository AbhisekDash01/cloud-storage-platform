import { useEffect, useMemo, useState } from "react";
import "./App.css";

const API = import.meta.env.VITE_API_BASE_URL || "";

async function request(path, options) {
  const response = await fetch(`${API}${path}`, options);
  if (!response.ok) {
    throw new Error(`Request failed (${response.status}). Check that the gateway and services are running.`);
  }
  return response.json();
}

function App() {
  const [folders, setFolders] = useState([]);
  const [files, setFiles] = useState([]);
  const [selectedFolder, setSelectedFolder] = useState("");
  const [folderName, setFolderName] = useState("");
  const [uploadFile, setUploadFile] = useState(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function refresh() {
    try {
      const [folderData, fileData] = await Promise.all([
        request("/api/folders"),
        request("/api/files"),
      ]);
      setFolders(folderData);
      setFiles(fileData);
      setMessage("");
    } catch (error) {
      setMessage(error.message);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  const visibleFiles = useMemo(
    () => selectedFolder
      ? files.filter((file) => String(file.folderId) === selectedFolder)
      : files,
    [files, selectedFolder],
  );

  async function createFolder(event) {
    event.preventDefault();
    if (!folderName.trim()) return;
    setBusy(true);
    try {
      const data = await request("/api/folders/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: folderName.trim(), parentId: null }),
      });
      if (data.Success === false) throw new Error(data.error || "Could not create folder.");
      setFolderName("");
      await refresh();
      setMessage("Folder created.");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function upload(event) {
    event.preventDefault();
    if (!uploadFile || !selectedFolder) {
      setMessage("Choose a folder and a file before uploading.");
      return;
    }
    const body = new FormData();
    body.append("name", uploadFile.name);
    body.append("folderId", selectedFolder);
    body.append("file", uploadFile);

    setBusy(true);
    try {
      const data = await request("/api/files/upload", { method: "POST", body });
      if (data.error) throw new Error(data.error);
      setUploadFile(null);
      event.target.reset();
      await refresh();
      setMessage("File uploaded successfully.");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function search(event) {
    event.preventDefault();
    if (!query.trim()) {
      setResults(null);
      return;
    }
    setBusy(true);
    try {
      setResults(await request(`/api/search?query=${encodeURIComponent(query.trim())}`));
      setMessage("");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  function download(file) {
    window.location.href = `${API}/api/files/download/${file.id}`;
  }

  const displayedFiles = results ? results.files : visibleFiles;
  const displayedFolders = results ? results.folders : folders;

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#">
          <span className="brand-mark">✦</span>
          <span>Cloud<span className="brand-light">space</span></span>
        </a>
        <div className="side-label">WORKSPACE</div>
        <button className="nav-item active" onClick={() => { setResults(null); setSelectedFolder(""); }}>
          <span>▦</span> My storage
        </button>
        <div className="side-label folder-label">YOUR FOLDERS</div>
        <div className="side-folders">
          {folders.map((folder) => (
            <button
              className={`nav-item ${selectedFolder === String(folder.id) ? "active" : ""}`}
              key={folder.id}
              onClick={() => { setSelectedFolder(String(folder.id)); setResults(null); }}
              title={folder.name}
            >
              <span className="folder-icon">▰</span>
              <span className="truncate">{folder.name}</span>
            </button>
          ))}
          {folders.length === 0 && <p className="empty-hint">Create a folder to get started.</p>}
        </div>
        <div className="sidebar-bottom">
          <div className="storage-icon">☁</div>
          <strong>Your files, together.</strong>
          <span>Simple storage for your everyday work.</span>
        </div>
      </aside>

      <section className="main-panel">
        <header className="topbar">
          <div className="breadcrumb">Workspace <span>/</span> <strong>My storage</strong></div>
          <div className="online"><i /> Services connected</div>
        </header>

        <div className="content">
          <section className="hero">
            <div>
              <div className="eyebrow">YOUR PERSONAL CLOUD</div>
              <h1>Everything in its <em>right place.</em></h1>
              <p>Store, organize, and find your files—all in one calm, simple space.</p>
            </div>
            <div className="hero-art" aria-hidden="true">
              <div className="orb orb-one" /><div className="orb orb-two" />
              <div className="cloud-card">☁<span>⌁</span></div>
            </div>
          </section>

          {message && (
            <div className={`notice ${message.includes("successfully") || message === "Folder created." ? "success" : ""}`}>
              <span>{message}</span>
              <button onClick={() => setMessage("")} aria-label="Dismiss">×</button>
            </div>
          )}

          <section className="action-grid">
            <form className="action-card" onSubmit={createFolder}>
              <div className="card-icon purple">＋</div>
              <div className="card-copy"><h2>New folder</h2><p>Make a space for related files.</p></div>
              <div className="inline-form">
                <input value={folderName} onChange={(e) => setFolderName(e.target.value)} placeholder="e.g. Project files" aria-label="Folder name" />
                <button className="button button-dark" disabled={busy}>Create</button>
              </div>
            </form>

            <form className="action-card" onSubmit={upload}>
              <div className="card-icon peach">↑</div>
              <div className="card-copy"><h2>Upload a file</h2><p>Add a file to one of your folders.</p></div>
              <div className="inline-form upload-form">
                <select value={selectedFolder} onChange={(e) => setSelectedFolder(e.target.value)} aria-label="Choose upload folder">
                  <option value="">Choose a folder</option>
                  {folders.map((folder) => <option key={folder.id} value={folder.id}>{folder.name}</option>)}
                </select>
                <label className="button button-outline file-picker">
                  {uploadFile ? "Choose another" : "Choose file"}
                  <input type="file" onChange={(e) => setUploadFile(e.target.files?.[0] || null)} />
                </label>
                <button className="button button-dark" disabled={busy || !uploadFile}>Upload</button>
              </div>
              {uploadFile && <div className="chosen-file">{uploadFile.name}</div>}
            </form>
          </section>

          <form className="search-bar" onSubmit={search}>
            <span className="search-icon">⌕</span>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search files and folders..." aria-label="Search files and folders" />
            {query && <button type="button" className="clear-search" onClick={() => { setQuery(""); setResults(null); }}>Clear</button>}
            <button className="button button-dark search-button" disabled={busy}>Search</button>
          </form>

          <section className="library">
            <div className="section-heading">
              <div><div className="eyebrow">{results ? "SEARCH RESULTS" : "YOUR LIBRARY"}</div><h2>{results ? `Results for “${query}”` : "Browse your space"}</h2></div>
              <span className="item-count">{displayedFolders.length} folders · {displayedFiles.length} files</span>
            </div>

            {displayedFolders.length > 0 && (
              <>
                <h3 className="subheading">Folders</h3>
                <div className="folder-grid">
                  {displayedFolders.map((folder) => (
                    <button className="folder-card" key={folder.id} onClick={() => { setSelectedFolder(String(folder.id)); setResults(null); }}>
                      <span className="folder-tile">▰</span><span className="folder-name">{folder.name}</span><span className="folder-arrow">↗</span>
                    </button>
                  ))}
                </div>
              </>
            )}

            <h3 className="subheading file-heading">Files</h3>
            <div className="file-list">
              {displayedFiles.map((file) => (
                <div className="file-row" key={file.id}>
                  <div className="file-type">FILE</div>
                  <div className="file-meta"><strong>{file.name}</strong><span>{file.size ? `${file.size} bytes` : "Stored in your cloud"}</span></div>
                  <button className="download-button" onClick={() => download(file)}>↓ <span>Download</span></button>
                </div>
              ))}
              {displayedFiles.length === 0 && (
                <div className="empty-state"><div className="empty-symbol">◇</div><strong>{results ? "No matches found" : "Your files will feel at home here"}</strong><span>{results ? "Try another search term." : "Upload a file to a folder to see it in your library."}</span></div>
              )}
            </div>
          </section>
          <footer>Made for a little more breathing room. <span>Cloudspace</span></footer>
        </div>
      </section>
    </main>
  );
}

export default App;
