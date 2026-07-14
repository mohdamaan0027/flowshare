import React, { useEffect, useRef, useState } from "react";
import { useKindeAuth } from "@kinde-oss/kinde-auth-react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { io } from "socket.io-client";
import FileHolder from "./components/fileHolder";
import "./dashboard.css";

const socket = io("http://localhost:3000", { autoConnect: false });

interface NameInterface {
  public_id: string;
  name: string;
}

interface GotDataTypes {
  from: string;
  to: string;
  data: string;
  isChecked?: string;
}

function Dashboard() {
  const { user, logout, isLoading, isAuthenticated } = useKindeAuth();

  const [searchVal, setSearchVal] = useState<string>("");
  const inputReff = useRef<HTMLInputElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [data, setData] = useState<unknown | null>(null);
  const [isSharing, setIsSharing] = useState<boolean>(false);
  const [isReallyShare, setReallyShare] = useState<boolean>(false);
  const [sharingData, setSharingData] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [emailVal, setEmailVal] = useState<string>("");
  const [gotData, setGotData] = useState<boolean>(false);
  const [actuallGotData, setActuallGotData] = useState<Array<GotDataTypes>>([]);
  const [deletingPhase, setDeletingPhase] = useState<boolean>(false);
  const [fileSize, setFileSize] = useState<number | null>(null);
  const [fileName, setFileName] = useState<Array<NameInterface>>([]);
  const [piClick, setPiClick] = useState<boolean>(false);
  const [receivedData, setReceivedData] = useState<Array<any>>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [mode, setMode] = useState<string>("");

  const navigate = useNavigate();

  const fileSizeMb = fileSize ? fileSize / 1024 : null;
  const isFileTooLarge = fileSize !== null && fileSize > 102400;
  const pendingCount = actuallGotData.length;
  const avatarUrl =
    (user as any)?.picture ||
    "https://i.pinimg.com/236x/25/9f/0a/259f0a548262303def1ce5e109edaeb2.jpg";

  useEffect(() => {
    if (!isAuthenticated || !user) return;

    socket.connect();

    const handleConnect = () => {
      checkUser(user, socket.id);
      socket.emit("getMail", user?.email);
    };

    socket.on("connect", handleConnect);

    if (socket.connected) {
      handleConnect();
    }

    return () => {
      socket.off("connect", handleConnect);
      socket.disconnect();
    };
  }, [user, isAuthenticated]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate("/home");
    }
  }, [isLoading, isAuthenticated, navigate]);

  useEffect(() => {
    if (user) {
      reloadData();
    }
  }, [isUploading]);

  useEffect(() => {
    if (file) {
      setFileSize(file.size / 1024);
    } else {
      setFileSize(null);
    }
  }, [file]);

  useEffect(() => {
    const handleMessage = (data: any) => {
      const { mail, mailVal, shareData } = data.newToBeShared;

      const newReceivedFile = {
        from: mail,
        to: mailVal,
        data: shareData,
        isChecked: "false",
      };

      setActuallGotData((pre) => [...pre, newReceivedFile]);
      setReceivedData((pre) => [...pre, newReceivedFile]);
      setGotData(true);
    };

    socket.on("myMessage", handleMessage);

    return () => {
      socket.off("myMessage", handleMessage);
    };
  }, []);

  useEffect(() => {
    const handleConnectError = (err: any) => {
      console.log("Connection error:", err.message);
    };

    socket.on("connect_error", handleConnectError);

    return () => {
      socket.off("connect_error", handleConnectError);
    };
  }, []);

  useEffect(() => {
    setGotData(actuallGotData.length >= 1);
  }, [actuallGotData]);

  async function reloadData(): Promise<void> {
    if (!user) return;

    try {
      const result = await axios.post("http://localhost:3000/reloadData", {
        user,
      });

      setData(result.data[0].data);
    } catch (error) {
      console.log(error);
    }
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

  async function checkUser(e: any, f: any) {
    try {
      const result = await axios.post("http://localhost:3000/checkUser", {
        e,
        f,
      });

      setData(result.data[0].data);

      setTimeout(() => {
        getName();
      }, 1000);

      const filteredArr = result.data[0].received.filter((e: any) => {
        return e.isChecked === "false";
      });

      setReceivedData(result.data[0].received);
      setActuallGotData(filteredArr);

      const myMode: string =
        result?.data[0].modes === null ? "private" : result?.data[0].modes;

      setMode(myMode);
    } catch (error) {
      console.log(error);
    }
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;

    if (files && files[0]) {
      setFile(files[0]);
    }
  }

  async function handleSubmit() {
    if (isFileTooLarge || !file) return;

    if (!user) {
      navigate("/home");
      return;
    }

    if (isUploading) return;

    try {
      setIsUploading(true);
      setLoading(true);

      const id: string = user.id || "";
      const formData = new FormData();

      formData.append("file", file);
      formData.append("id", id);

      const result = await axios.post(
        "http://localhost:3000/upload-data",
        formData,
        {
          headers: {},
        }
      );

      if (result.status === 200) {
        setFile(null);

        if (inputReff.current) {
          inputReff.current.value = "";
        }

        await reloadData();
      }
    } catch (error) {
      console.log(error);
    } finally {
      setIsUploading(false);
      setLoading(false);
    }
  }

  async function further(toBeShared: any, newPublicId: string) {
    try {
      const result: any = await axios.post("http://localhost:3000/further", {
        toBeShared,
        newPublicId,
      });

      if (result.status === 200) {
        socket.emit("shareMessage", {
          toBeShared,
          publicId: newPublicId,
        });
      }
    } catch (error) {
      console.log(error);
    }
  }

  async function handleShare(): Promise<void> {
    setMessage("");

    const email = user?.email;

    const toBeShared: any = {
      mailVal: emailVal,
      shareData: sharingData,
      mail: email,
    };

    if (!emailVal) return;

    try {
      setReallyShare(true);

      const result: any = await axios.post("http://localhost:3000/share-data", {
        emailVal,
        sharingData,
        email,
      });

      if (result.status === 200) {
        const newPublicId: string = result.data;

        await further(toBeShared, newPublicId);

        setMessage("File shared successfully");
        setEmailVal("");
        setReallyShare(false);
      }
    } catch (error: any) {
      setReallyShare(false);
      setMessage(error?.response?.data || "Something went wrong");
      console.log(error);
    }
  }

  async function clearShare(e: React.MouseEvent<HTMLElement>) {
    const clickType = e.currentTarget.getAttribute("data-name");
    const dataType: string | null = e.currentTarget.getAttribute("data-set");
    const myId: string | null = user!.id;

    try {
      setDeletingPhase(true);

      const result: any = await axios.post("http://localhost:3000/clearShare", {
        dataType,
        clickType,
        myId,
      });

      if (result.status === 200) {
        const filteredArr = actuallGotData.filter((e) => e.data !== dataType);

        setActuallGotData(filteredArr);

        setReceivedData((pre) =>
          pre.map((item) =>
            item.data === dataType
              ? {
                  ...item,
                  isChecked: clickType === "tick" ? "tick" : "wrong",
                }
              : item
          )
        );

        reloadData();
      }
    } catch (error) {
      console.log(error);
    } finally {
      setDeletingPhase(false);
    }
  }

  return (
    <main className="dashboard-page">
      <div className="dashboard-orb dashboard-orb-one"></div>
      <div className="dashboard-orb dashboard-orb-two"></div>
      <div className="dashboard-orb dashboard-orb-three"></div>

      <aside className="dashboard-sidebar">
        <div className="dashboard-brand">
          <div className="dashboard-brand-icon">F</div>
          <div>
            <h2>FlowShare</h2>
            <p>Realtime ZIP sharing</p>
          </div>
        </div>

        <div className="upload-panel">
          <div className="panel-label">Upload Center</div>

          <label className={`upload-dropzone ${file ? "has-file" : ""}`}>
            <input
              type="file"
              accept=".zip"
              onChange={handleFileChange}
              ref={inputReff}
              className="upload-input"
            />

            <div className="upload-drop-icon">
              <i className="fa-solid fa-file-zipper"></i>
            </div>

            <div>
              <h3>{file ? file.name : "Select ZIP file"}</h3>
              <p>
                {fileSizeMb
                  ? `${String(fileSizeMb).slice(0, 5)} MB selected`
                  : "Maximum upload size is 100 MB"}
              </p>
            </div>
          </label>

          {isFileTooLarge ? (
            <p className="upload-warning">File size must be less than 100 MB</p>
          ) : null}

          <button
            type="button"
            className="upload-submit"
            onClick={handleSubmit}
            disabled={!file || isUploading || isFileTooLarge}
          >
            {isUploading ? "Uploading..." : file ? "Send File" : "Choose ZIP First"}
          </button>
        </div>

        <div className="sidebar-stats">
          <div>
            <span>{Array.isArray(data) ? data.length : 0}</span>
            <p>Total files</p>
          </div>

          <div>
            <span>{pendingCount}</span>
            <p>Pending</p>
          </div>
        </div>

        <div className="sidebar-tip">
          <i className="fa-solid fa-bolt"></i>
          <p>Share files globally to users whether online or offline</p>
        </div>
      </aside>

      <section className="dashboard-main">
        <header className="dashboard-topbar">
          <div className="dashboard-title">
            <p>Dashboard</p>
            <h1>Manage your shared ZIP files</h1>
          </div>

          <div className="topbar-actions">
            <div className="dashboard-search">
              <i className="fa-solid fa-magnifying-glass"></i>
              <input
                type="text"
                placeholder="Search user by email"
                value={searchVal}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setSearchVal(e.target.value)
                }
              />
              <button
                type="button"
                onClick={() => {
                  searchVal &&
                    searchVal.length > 3 &&
                    navigate("/search", { state: { searchVal } });
                }}
              >
                Go
              </button>
            </div>

            <div className="profile-area">
              <button
                type="button"
                className="profile-avatar"
                onClick={() => setPiClick(!piClick)}
              >
                <img src={avatarUrl} alt="Profile" />
              </button>

              <div className={`profile-menu ${piClick ? "is-open" : ""}`}>
                <p>{user?.email}</p>
                <button type="button" onClick={logout as any}>
                  Logout
                </button>
              </div>
            </div>
          </div>
        </header>

        <section className="workspace-panel">
          <FileHolder
            data={data}
            user={user}
            setIsSharing={setIsSharing}
            setSharingData={setSharingData}
            fileName={fileName}
            setFileName={setFileName}
            receivedData={receivedData}
            mode={mode}
            setMode={setMode}
            loading={loading}
            setLoading={setLoading}
          />
        </section>

        {fileSizeMb ? (
          <div className={`file-size-pill ${isFileTooLarge ? "danger" : "safe"}`}>
            {String(fileSizeMb).slice(0, 5)} MB
          </div>
        ) : null}

        {isSharing ? (
          <div className="modal-backdrop">
            <div className="share-modal">
              {!isReallyShare ? (
                <button
                  type="button"
                  className="modal-close"
                  onClick={() => {
                    setIsSharing(false);
                    setMessage(null);
                    setEmailVal("");
                  }}
                >
                  <i className="fa-solid fa-xmark"></i>
                </button>
              ) : null}

              <div className="modal-icon">
                <i className="fa-solid fa-paper-plane"></i>
              </div>

              <h2>Share this file</h2>
              <p>Enter the registered email of the receiver.</p>

              <input
                type="email"
                className="modal-input"
                placeholder="receiver@email.com"
                value={emailVal}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setEmailVal(e.currentTarget.value)
                }
              />

              <button
                type="button"
                className="modal-primary"
                onClick={handleShare}
                disabled={isReallyShare}
              >
                {isReallyShare ? "Sharing..." : "Share File"}
              </button>

              {message ? <p className="modal-message">{message}</p> : null}
            </div>
          </div>
        ) : null}

        {gotData && actuallGotData.length >= 1 ? (
          <div className="requests-floating-panel">
            <div className="requests-header">
              <div>
                <p>Incoming Requests</p>
                <h2>{actuallGotData.length} pending file</h2>
              </div>
              <div className="request-pulse"></div>
            </div>

            <div className="requests-list">
              {actuallGotData.map((e, i) => {
                return (
                  <div className="request-card" key={i}>
                    <div className="request-file-icon">
                      <i className="fa-solid fa-file-zipper"></i>
                    </div>

                    <div className="request-info">
                      <h3>{String(e.data).slice(0, 22)}...</h3>
                      <p>
                        From <span>{e.from}</span>
                      </p>
                      <p>
                        To <span>{e.to}</span>
                      </p>
                    </div>

                    <div className="request-actions">
                      {!deletingPhase ? (
                        <>
                          <button
                            type="button"
                            className="reject-btn"
                            data-name="wrong"
                            onClick={clearShare}
                            data-set={e.data}
                          >
                            Reject
                          </button>

                          <button
                            type="button"
                            className="accept-btn"
                            data-name="tick"
                            onClick={clearShare}
                            data-set={e.data}
                          >
                            Accept
                          </button>
                        </>
                      ) : (
                        <span className="request-loading">Processing...</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}
      </section>
    </main>
  );
}

export default Dashboard;