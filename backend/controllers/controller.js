import { db } from "../app.js";
import { cloudinary } from "../upload.js";

// dashboard functionallity ----->

const checkUser = async (req, res) => {
  const user = req.body.e;
  const socket = req.body.f;
  try {
    const result = await db.query("SELECT * FROM users WHERE email = $1", [
      user?.email,
    ]);

    if (result.rowCount == 0) {
      await db.query("INSERT INTO users(email, id) VALUES($1, $2)", [
        user?.email,
        user?.id,
      ]);
      await db.query("INSERT INTO files(id) VALUES($1)", [user.id]);
      await db.query("UPDATE users SET socket = $1 WHERE email = $2", [
        socket,
        user.email,
      ]);
      const data = await db.query("SELECT * FROM files WHERE id = $1", [
        user.id,
      ]);
      res.status(200).send(data.rows);
      return;
    } else {
      await db.query("UPDATE users SET socket = $1 WHERE email = $2", [
        socket,
        user.email,
      ]);
      const data = await db.query("SELECT * FROM files WHERE id = $1", [
        user.id,
      ]);
      res.status(200).send(data.rows);
    }
  } catch (error) {
    console.log(error);
    res.status(400).send(error);
  }
};

const uploadData = async (req, res) => {
  try {
    const idPrefix = req.body.id || "default";

    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: "",
      public_id: `${idPrefix}-${Date.now()}`,
      resource_type: "raw",
      format: "zip",
      access_mode: "public",
    });

    try {
      await db.query(
        "UPDATE files SET data = array_append(data, $1::jsonb) WHERE id = $2",
        [result, idPrefix]
      );
      res.status(200).json({
        message: "Uploaded successfully",
        data: result,
      });
    } catch (error) {
      console.log(error);
      res.status(400).send(error);
    }
  } catch (error) {
    console.error("Error in uploadData:", error);
    res.status(400).send({ message: "Error in file upload", error });
  }
};

const reloadData = async (req, res) => {
  const { user } = req.body;
  if (!user) {
    res.status(400).send("user is undefined");
    return;
  }
  try {
    const data = await db.query("SELECT * FROM files WHERE id = $1", [user.id]);
    res.status(200).json(data.rows);
  } catch (error) {
    console.log(error);
    res.status(400).send(error);
  }
};

const shareData = async (req, res) => {
  const { emailVal, sharingData, email } = req.body;
  const data = await db.query("SELECT * FROM users WHERE email = $1", [
    emailVal,
  ]);
  if (!data.rowCount || data.rows[0].email === email) {
    res.status(400).send("no user found");
    return;
  }
  try {
    const { socket, id } = data.rows[0];
    const newPublicId = `${id}-${Date.now()}`;

    console.log(sharingData);

    const url = cloudinary.url(sharingData, {
      resource_type: "raw",
    });

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(
        `Failed to fetch file from Cloudinary: ${response.statusText}`
      );
    }

    const result = await cloudinary.uploader.upload(url, {
      folder: "",
      resource_type: "raw",
      public_id: newPublicId,
      overwrite: false,
      format: "zip",
      access_mode: "public",
    });

    if (result) {
      try {
        const updated = await db.query(
          "UPDATE files SET data = array_append(data, $1::jsonb) WHERE id = $2",
          [result, id]
        );
        res.status(200).send(newPublicId);
      } catch (error) {
        res.status(400).send(error.message);
        console.log(error);
      }
    } else {
      res.status(400).send("Something went wrong");
      return;
    }
  } catch (error) {
    console.log(error);
    res.status(400).send(error.message || "an error occured");
    return;
  }
};

const further = async (req, res) => {
  try {
    // destructure safely
    const { mailVal } = req.body.toBeShared || {};
    const newPublicId = req.body.newPublicId;

    if (!mailVal || !newPublicId) {
      return res.status(400).send("missing mailVal or newPublicId");
    }

    // 1) find recipient
    const userRes = await db.query("SELECT * FROM users WHERE email = $1", [mailVal]);
    if (!userRes.rowCount) {
      return res.status(400).send("no user found for that email");
    }

    const recipient = userRes.rows[0];
    const toBeFilled = {
      from: req.body.toBeShared.mail, 
      to: mailVal,
      data: newPublicId,
      isChecked: "false",
    };

    await db.query(
      "UPDATE files SET received = array_append(received, $1::jsonb) WHERE id = $2",
      [JSON.stringify(toBeFilled), recipient.id]
    );

    const shared = {
      socket: recipient.socket,
      publicId: newPublicId,
    };
    return res.status(200).send(shared);

  } catch (error) {
    console.error("further error:", error);
    return res.status(500).send(error.message || "an error occured");
  }
};

const clearShare = async (req, res) => {
  console.log(req.body);

  const { dataType, clickType, myId } = req.body;

  if (!dataType || !clickType || !myId) {
    return res.status(400).send("missing dataType, clickType, or myId");
  }

  if (clickType !== "tick" && clickType !== "wrong") {
    return res.status(400).send("invalid click type");
  }

  const newStatus = clickType === "tick" ? "tick" : "wrong";

  try {
    await db.query(
      `
      UPDATE files
      SET received = COALESCE(
        (
          SELECT array_agg(
            CASE
              WHEN elem->>'data' = $1
              THEN jsonb_set(elem, '{isChecked}', to_jsonb($2::text), true)
              ELSE elem
            END
          )
          FROM unnest(received) AS elem
        ),
        ARRAY[]::jsonb[]
      )
      WHERE id = $3
      `,
      [dataType, newStatus, myId]
    );

    if (clickType === "tick") {
      return res.status(200).send("kept");
    }

    const public_id = `${dataType}.zip`;

    await db.query(
      `
      UPDATE files
      SET data = COALESCE(
        ARRAY(
          SELECT elem
          FROM unnest(data) AS elem
          WHERE elem->>'public_id' <> $1
        ),
        ARRAY[]::jsonb[]
      )
      WHERE id = $2
      `,
      [public_id, myId]
    );

    console.log(`deleting asset with ${public_id}`);

    const result = await cloudinary.uploader.destroy(public_id, {
      resource_type: "raw",
    });

    console.log("Delete response:", result);

    return res.status(200).send("deleted");
  } catch (error) {
    console.log("clearShare error:", error);
    return res.status(400).send(error.message);
  }
};

const getName = async (req, res) => {
  const id = req.body.user.id;
  try {
    const result = await db.query("SELECT name FROM files WHERE id = $1", [id]);
    res.status(200).json(result.rows);
  } catch (error) {
    console.log(error);
    res.status(400).send(error.message);
  }
};

const setName = async (req, res) => {
  const { id, nameVal, user_id } = req.body;
  const toBeFilled = {
    public_id: id,
    name: nameVal,
  };
  try {
    const result = await db.query(
      `UPDATE files 
        SET name = 
          CASE 
            WHEN EXISTS (
              SELECT 1 FROM unnest(name) AS elem WHERE (elem->>'public_id') = $1
            )
            THEN (
              SELECT array_agg(
                CASE 
                  WHEN (elem->>'public_id') = $1 THEN jsonb_build_object('public_id', $1, 'name', $2::text)
                  ELSE elem
                END
              )::jsonb[]
              FROM unnest(name) AS elem
            )
            ELSE array_append(name, $3::jsonb)  -- Append new entry if not found
          END
        WHERE id = $4 
        RETURNING *`,
      [id, nameVal, toBeFilled, user_id]
    );
    console.log("we did");
    res.status(200).json(result.rows);
  } catch (error) {
    console.log(error);
    res.status(400).send(error.message);
  }
};

const setMode = async (req, res) => {
  const { mode, id } = req.body;
  try {
    await db.query("UPDATE files SET modes = $1 WHERE id = $2", [mode, id]);
    res.status(200).send("done");
  } catch (error) {
    console.log(error);
    res.status(400).send(error);
  }
};

// search functionallity goes here ----->

const checkSearch = async (req, res) => {
  const { searchVal } = req.body;
  try {
    const result = await db.query("SELECT * FROM users WHERE email = $1", [
      searchVal,
    ]);
    if (result.rowCount > 0) {
      const id = result.rows[0].id;
      const getData = await db.query(
        "SELECT data, name, modes FROM files WHERE id = $1",
        [id]
      );
      res.status(200).json(getData.rows[0]);
    } else {
      res.status(400).send("no user found");
    }
  } catch (error) {
    console.log(error);
    res.status(400).send("something went wrong!");
  }
};

export {
  checkUser,
  uploadData,
  reloadData,
  shareData,
  further,
  clearShare,
  getName,
  setName,
  setMode,
  checkSearch,
};
