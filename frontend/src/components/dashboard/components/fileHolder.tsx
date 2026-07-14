import axios from "axios";
import React, { useEffect, useState } from "react";

function FileHolder({
  data,
  user,
  setIsSharing,
  setSharingData,
  fileName,
  setFileName,
  receivedData,
  mode,
  setMode,
  loading,
  setLoading,
}: any) {
  const [index, setIndex] = useState<number | null>(null);
  const [nameVal, setNameVal] = useState<string | null>(null);
  const [canSetName, setCanSetName] = useState<boolean>(false);
  const [tab, setTab] = useState<string>("files");

  const totalFiles = Array.isArray(data) ? data.length : 0;
  const totalReceived = Array.isArray(receivedData) ? receivedData.length : 0;

  async function handleClick(e: React.MouseEvent<HTMLElement>) {
    const myIndex = Number(e.currentTarget.getAttribute("data-index"));

    setIndex((): number | null => {
      if (myIndex === index) {
        return null;
      }

      if (myIndex === 0 || myIndex) {
        return myIndex;
      }

      return null;
    });

    setCanSetName(false);
  }

  async function getName(): Promise<void> {
    try {
      const result = await axios.post("http://localhost:3000/getName", {
        user,
      });

      if (Array.isArray(result.data[0].name) && result.data[0].name.length > 0) {
        setFileName(
          result.data[0].name.map((e: any) => ({
            public_id: e.public_id,
            name: e.name,
          }))
        );
      }
    } catch (error) {
      console.log(error);
    }
  }

  function getFileDisplayName(file: any) {
    if (Array.isArray(fileName) && fileName.length > 0) {
      const fileData = fileName.find((item: any) => item.public_id === file.public_id);

      if (fileData) {
        return String(fileData.name).slice(0, 18);
      }
    }

    return String(file.public_id).slice(0, 18);
  }

  async function handleRequest(e: React.MouseEvent<HTMLElement>) {
    const type = e.currentTarget.getAttribute("data-type");

    if (!Array.isArray(data) || index === null || !data[index]) return;

    const selectedFile = data[index];

    if (type === "download") {
      const cloudName = "dda3cim4w";
      const publicId = selectedFile.public_id;
      const fileUrl = `https://res.cloudinary.com/${cloudName}/raw/upload/fl_attachment/${publicId}`;

      const link = document.createElement("a");

      link.href = fileUrl;
      link.download = `${publicId}`;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setIndex(null);
    } else if (type === "share") {
      setIsSharing(true);
      setSharingData(selectedFile.public_id);
      setIndex(null);
    }
  }

  async function setName(e: React.MouseEvent<HTMLElement>) {
    const id = e.currentTarget.getAttribute("data-id");
    const user_id: string = user.id;

    if (nameVal && nameVal.length < 20 && nameVal.length > 5) {
      try {
        const result = await axios.post("http://localhost:3000/setName", {
          id,
          nameVal,
          user_id,
        });

        if (result.status === 200) {
          getName();
          setIndex(null);
          setCanSetName(false);
          setNameVal("");
        }
      } catch (error) {
        console.log(error);
        setIndex(null);
        setCanSetName(false);
      }
    }
  }

  async function modeSetler() {
    if (!user) return;

    if (mode === "public") {
      try {
        await axios.post("http://localhost:3000/setMode", {
          mode: "private",
          id: user.id,
        });

        setMode("private");
      } catch (error) {
        console.log(error);
      }
    } else {
      try {
        await axios.post("http://localhost:3000/setMode", {
          mode: "public",
          id: user.id,
        });

        setMode("public");
      } catch (error) {
        console.log(error);
      }
    }
  }

  useEffect(() => {
    if (!user) {
      setLoading(true);
    } else {
      setLoading(false);
    }
  }, [user]);

  return (
    <div className="file-module">
      {loading ? (
        <div className="loader-container">
          <div className="loader"></div>
        </div>
      ) : null}

      <div className="file-module-header">
        <div>
          <p>Workspace</p>
          <h2>{tab === "files" ? "Your Files" : "Received History"}</h2>
        </div>

        <div className="file-module-count">
          {tab === "files" ? `${totalFiles} files` : `${totalReceived} records`}
        </div>
      </div>

      <div className="file-module-tabs">
        <button
          type="button"
          className={`file-tab ${tab === "files" ? "active" : ""}`}
          onClick={() => setTab("files")}
        >
          <i className="fa-solid fa-folder-open"></i>
          Files
        </button>

        <button
          type="button"
          className={`file-tab ${tab === "received" ? "active" : ""}`}
          onClick={() => setTab("received")}
        >
          <i className="fa-solid fa-inbox"></i>
          Received
        </button>

        <button
          type="button"
          className={`file-tab mode-tab ${mode === "public" ? "public" : "private"}`}
          onClick={modeSetler}
        >
          <i className={mode === "public" ? "fa-solid fa-globe" : "fa-solid fa-lock"}></i>
          {mode === "public" ? "Public" : "Private"}
        </button>
      </div>

      {tab === "files" ? (
        <div className="file-content">
          {Array.isArray(data) && data.length > 0 ? (
            <div className="files-grid">
              {data.map((e: any, i: number) => (
                <article className={`file-card ${index === i ? "is-active" : ""}`} key={i}>
                  <button
                    type="button"
                    className="file-card-main"
                    data-index={i}
                    onClick={handleClick}
                  >
                    <div className="file-card-icon">
                      <i className="fa-solid fa-file-zipper"></i>
                    </div>

                    <div className="file-card-info">
                      <h3>{getFileDisplayName(e)}</h3>
                      <p>{String(e.public_id).slice(0, 28)}...</p>
                    </div>
                  </button>

                  {index === i ? (
                    <div className="file-options">
                      <button
                        type="button"
                        onClick={handleRequest}
                        data-type="download"
                        className="file-option-btn"
                      >
                        <i className="fa-solid fa-download"></i>
                        Download
                      </button>

                      <button
                        type="button"
                        onClick={handleRequest}
                        data-type="share"
                        className="file-option-btn"
                      >
                        <i className="fa-solid fa-share-nodes"></i>
                        Share
                      </button>

                      <button
                        type="button"
                        onClick={() => setCanSetName(!canSetName)}
                        data-id={e.public_id}
                        className="file-option-btn"
                      >
                        <i className="fa-solid fa-pen"></i>
                        Set Name
                      </button>

                      {canSetName ? (
                        <div className="set-name-div">
                          <input
                            type="text"
                            minLength={3}
                            maxLength={15}
                            placeholder="File name"
                            value={nameVal || ""}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                              setNameVal(e.target.value)
                            }
                          />

                          <button type="button" data-id={e.public_id} onClick={setName}>
                            Save
                          </button>
                        </div>
                      ) : null}
                    </div>
                  ) : null}
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div>
                <i className="fa-solid fa-cloud-arrow-up"></i>
              </div>
              <h3>No files uploaded yet</h3>
              <p>Upload a ZIP file from the sidebar to start sharing.</p>
            </div>
          )}
        </div>
      ) : (
        <div className="received-content">
          {Array.isArray(receivedData) && receivedData.length > 0 ? (
            <div className="received-table-wrapper">
              <table className="received-table">
                <thead>
                  <tr>
                    <th>Data</th>
                    <th>From</th>
                    <th>To</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {[...receivedData]
                    .sort(
                      (a, b) =>
                        Number(b.data.split("-").pop()) - Number(a.data.split("-").pop())
                    )
                    .map((e, i) => (
                      <tr key={i}>
                        <td>{e.data}</td>
                        <td>{e.from}</td>
                        <td>{e.to}</td>
                        <td>
                          <span className={`status-pill status-${e.isChecked}`}>
                            {e.isChecked}
                          </span>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state">
              <div>
                <i className="fa-solid fa-inbox"></i>
              </div>
              <h3>No received files yet</h3>
              <p>Shared files and request history will appear here.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default FileHolder;