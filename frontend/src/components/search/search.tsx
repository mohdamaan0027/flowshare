import axios from "axios";
import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./search.css";

interface MyDataInterface {
  data: Array<any>;
  modes: string;
  name: Array<any>;
}

type SearchStatus = "loading" | "success" | "private" | "not-found" | "empty";

function Search() {
  const location = useLocation();
  const navigate = useNavigate();

  const searchVal = location?.state?.searchVal || "";

  const [searchInput, setSearchInput] = useState<string>(searchVal);
  const [status, setStatus] = useState<SearchStatus>("loading");
  const [myData, setMyData] = useState<MyDataInterface>({
    data: [],
    modes: "",
    name: [],
  });

  const totalSize = useMemo(() => {
    if (!Array.isArray(myData.data)) return 0;

    return myData.data.reduce((acc, file) => {
      return acc + Number(file.bytes || 0);
    }, 0);
  }, [myData.data]);

  async function checkSearch(): Promise<void> {
    if (!searchVal) {
      setStatus("not-found");
      return;
    }

    try {
      setStatus("loading");

      const result = await axios.post("http://localhost:3000/checkSearch", {
        searchVal,
      });

      if (result.status === 200) {
        if (result.data.modes === "private") {
          setStatus("private");
          return;
        }

        setMyData(result.data);

        if (Array.isArray(result.data.data) && result.data.data.length > 0) {
          setStatus("success");
        } else {
          setStatus("empty");
        }
      }
    } catch (error) {
      console.log(error);
      setStatus("not-found");
    }
  }

  function getFileDisplayName(file: any) {
    if (Array.isArray(myData.name) && myData.name.length > 0) {
      const hasMatch = myData.name.find((f) => f.public_id === file.public_id);

      if (hasMatch) {
        return hasMatch.name;
      }
    }

    return file.public_id;
  }

  function download(e: React.MouseEvent<HTMLElement>) {
    const cloudName = "dda3cim4w";
    const publicId = e.currentTarget.getAttribute("data-name");

    if (!publicId) return;

    const fileUrl = `https://res.cloudinary.com/${cloudName}/raw/upload/fl_attachment/${publicId}`;
    const link = document.createElement("a");

    link.href = fileUrl;
    link.download = `${publicId}`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  function handleSearchAgain() {
    if (searchInput.trim().length <= 3) return;

    navigate("/search", {
      state: {
        searchVal: searchInput.trim(),
      },
    });
  }

  useEffect(() => {
    setSearchInput(searchVal);
    checkSearch();
  }, [searchVal]);

  return (
    <main className="search-page">
      <div className="search-orb search-orb-one"></div>
      <div className="search-orb search-orb-two"></div>
      <div className="search-orb search-orb-three"></div>

      <nav className="search-nav">
        <button
          type="button"
          className="search-back"
          onClick={() => navigate("/dashboard")}
        >
          <i className="fa-solid fa-arrow-left"></i>
        </button>

        <div className="search-brand">
          <div className="search-brand-icon">F</div>
          <div>
            <h2>FlowShare Search</h2>
            <p>Discover public ZIP files</p>
          </div>
        </div>

        <div className="search-input-wrap">
          <i className="fa-solid fa-magnifying-glass"></i>
          <input
            type="email"
            placeholder="Search public user by email"
            value={searchInput}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setSearchInput(e.target.value)
            }
            onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
              if (e.key === "Enter") {
                handleSearchAgain();
              }
            }}
          />
          <button type="button" onClick={handleSearchAgain}>
            Search
          </button>
        </div>
      </nav>

      <section className="search-hero">
        <div>
          <p>Public Profile</p>
          <h1>{searchVal || "No email selected"}</h1>
          <span>
            {status === "success"
              ? "This user has enabled public file discovery."
              : status === "private"
              ? "This user profile is private."
              : status === "not-found"
              ? "We could not find this public user."
              : status === "empty"
              ? "This public profile has no files yet."
              : "Checking public profile..."}
          </span>
        </div>

        <div className="search-stats">
          <div>
            <strong>{Array.isArray(myData.data) ? myData.data.length : 0}</strong>
            <span>Files</span>
          </div>

          <div>
            <strong>{String(totalSize / (1024 * 1024)).slice(0, 5)}</strong>
            <span>MB</span>
          </div>

          <div className={status === "success" ? "live-status" : "live-status muted"}>
            <strong>{status === "success" ? "Public" : "Locked"}</strong>
            <span>Status</span>
          </div>
        </div>
      </section>

      <section className="search-content">
        {status === "loading" ? (
          <div className="search-state-card">
            <div className="search-loader"></div>
            <h2>Searching profile</h2>
            <p>Checking whether this user has a public file space.</p>
          </div>
        ) : null}

        {status === "private" ? (
          <div className="search-state-card locked-card">
            <div className="state-icon">
              <i className="fa-solid fa-lock"></i>
            </div>
            <h2>This profile is private</h2>
            <p>
              The user exists, but they have not enabled public mode for their
              files.
            </p>
            <button type="button" onClick={() => navigate("/dashboard")}>
              Back to Dashboard
            </button>
          </div>
        ) : null}

        {status === "not-found" ? (
          <div className="search-state-card">
            <div className="state-icon">
              <i className="fa-solid fa-user-slash"></i>
            </div>
            <h2>No public user found</h2>
            <p>
              Check the email spelling or search for a registered user with
              public mode enabled.
            </p>
            <button type="button" onClick={() => navigate("/dashboard")}>
              Back to Dashboard
            </button>
          </div>
        ) : null}

        {status === "empty" ? (
          <div className="search-state-card">
            <div className="state-icon">
              <i className="fa-solid fa-folder-open"></i>
            </div>
            <h2>No files available</h2>
            <p>This user is public, but no ZIP files are available right now.</p>
          </div>
        ) : null}

        {status === "success" ? (
          <div className="search-files-grid">
            {myData.data.map((e, i: number) => {
              const fileName = getFileDisplayName(e);
              const fileSize = String(e.bytes / (1024 * 1024)).slice(0, 5);

              return (
                <article className="search-file-card" key={i}>
                  <div className="search-file-glow"></div>

                  <div className="search-file-icon">
                    <i className="fa-solid fa-file-zipper"></i>
                  </div>

                  <div className="search-file-info">
                    <h3>{fileName}</h3>
                    <p>{String(e.public_id).slice(0, 42)}...</p>
                  </div>

                  <div className="search-file-footer">
                    <span>{fileSize} MB</span>

                    <button
                      type="button"
                      data-name={e.public_id}
                      onClick={download}
                    >
                      <i className="fa-solid fa-download"></i>
                      Download
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : null}
      </section>
    </main>
  );
}

export default Search;