// server.js
import express from "express";
import multer from "multer";
import fs from "fs";
import path from "path";
import { S3Client, PutObjectCommand, CreateBucketCommand, HeadBucketCommand } from "@aws-sdk/client-s3";

const app = express();
const upload = multer({ storage: multer.memoryStorage() }); // keep files in memory (small files ok)


const BUCKET = "test-minio";

// S3 / MinIO client
const s3 = new S3Client({
  region: "us-east-1",
  endpoint: "http://localhost:9000",      // MinIO endpoint
  credentials: { accessKeyId: "minioadmin", secretAccessKey: "minioadmin" },
  forcePathStyle: true,                  
});

// ensure bucket exists (create if not)
async function ensureBucket() {
  try {
    await s3.send(new HeadBucketCommand({ Bucket: BUCKET }));
    console.log("Bucket exists:", BUCKET);
  } catch (err) {
    console.log("Bucket not found, creating:", BUCKET);
    await s3.send(new CreateBucketCommand({ Bucket: BUCKET }));
    console.log("Bucket created:", BUCKET);
  }
}

// Single file upload endpoint
app.post("/upload/single", upload.single("file"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file provided" });

  try {
    await s3.send(new PutObjectCommand({
      Bucket: BUCKET,
      Key: req.file.originalname,
      Body: req.file.buffer,
      ContentLength: req.file.size,
    }));
    res.json({ status: "ok", key: req.file.originalname });
  } catch (err) {
    console.error("Upload error:", err);
    res.status(500).json({ status: "error", message: String(err) });
  }
});

// Multiple files upload endpoint
app.post("/upload/multiple", upload.array("files", 10), async (req, res) => {
  if (!req.files || req.files.length === 0) return res.status(400).json({ error: "No files" });

  const results = [];
  for (const file of req.files) {
    try {
      await s3.send(new PutObjectCommand({
        Bucket: BUCKET,
        Key: file.originalname,
        Body: file.buffer,
        ContentLength: file.size,
      }));
      results.push({ key: file.originalname, status: "ok" });
    } catch (err) {
      results.push({ key: file.originalname, status: "error", message: String(err) });
    }
  }
  res.json({ uploaded: results });
});

// Folder upload endpoint
app.post("/upload/folder", upload.array("files"), async (req, res) => {
  if (!req.files || req.files.length === 0) return res.status(400).json({ error: "No files" });

  const results = [];
  for (const file of req.files) {
    const key = file.originalname.replace(/\\/g, "/");
    try {
      await s3.send(new PutObjectCommand({
        Bucket: BUCKET,
        Key: key,
        Body: file.buffer,
        ContentLength: file.size,
      }));
      results.push({ key, status: "ok" });
    } catch (err) {
      results.push({ key, status: "error", message: String(err) });
    }
  }
  res.json({ uploaded: results });
});

// Multiple folders upload endpoint
app.post("/upload/folders", upload.array("files"), async (req, res) => {
  if (!req.files || req.files.length === 0) return res.status(400).json({ error: "No files" });

  const results = [];
  for (const file of req.files) {
    const key = file.originalname.replace(/\\/g, "/");
    try {
      await s3.send(new PutObjectCommand({
        Bucket: BUCKET,
        Key: key,
        Body: file.buffer,
        ContentLength: file.size,
      }));
      results.push({ key, status: "ok" });
    } catch (err) {
      results.push({ key, status: "error", message: String(err) });
    }
  }
  res.json({ uploaded: results });
});

app.use(express.static("public")); // serve index.html from ./public

// Upload endpoint: accepts multiple files under input name "files"
app.post("/upload", upload.array("files"), async (req, res) => {
  if (!req.files || req.files.length === 0) return res.status(400).json({ error: "No files" });

  const results = [];
  for (const file of req.files) {
    // file.originalname will include folder name if the browser provided it (webkitdirectory)
    const key = file.originalname.replace(/\\/g, "/"); // normalize Windows slashes
    try {
      await s3.send(new PutObjectCommand({
        Bucket: BUCKET,
        Key: key,
        Body: file.buffer,
        ContentLength: file.size,
      }));
      results.push({ key, status: "ok" });
    } catch (err) {
      console.error("Upload error:", key, err);
      results.push({ key, status: "error", message: String(err) });
    }
  }

  res.json({ uploaded: results });
});

const PORT = 3000;
app.listen(PORT, async () => {
  await ensureBucket();
  console.log(`Server listening on http://localhost:${PORT}`);
  console.log(`Open http://localhost:${PORT} to upload files`);
});
