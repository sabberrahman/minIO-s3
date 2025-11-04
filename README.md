# MinIO — S3-compatible object storage (open-source alternative to AWS S3)
![minIO](https://blog.elest.io/content/images/2022/06/minio-2.svg)

MinIO is an open-source, high-performance object storage server compatible with the AWS S3 API. It can be used as a drop-in alternative for development, testing, and production: existing S3 processes, packages, and SDK calls work the same — only the endpoint and credentials change. Ideal for local testing and CI.

![objecxt](https://x2fwbhwcpl.ufs.sh/f/B0R8RonUsFJWie0eYwHOB9aEc0K6gVMhlbksPedRtTFH2XnD)

## Features
- S3 API compatibility (use your existing S3 clients and SDKs)
- Lightweight and fast (single binary or container)
- Easy to run locally or in containers
- Suitable for tests — no code changes required, just point to MinIO

## Quickstart (Docker)
Run a quick MinIO server:
```
docker run -p 9000:9000 -p 9001:9001 \
    -e MINIO_ROOT_USER=minioadmin \
    -e MINIO_ROOT_PASSWORD=minioadmin \
    -v /data/minio:/data \
    quay.io/minio/minio server /data --console-address ":9001"
```

Console: http://localhost:9001  
S3 endpoint: http://localhost:9000

## Quickstart (single binary)
Download and run:
```
wget https://dl.min.io/server/minio/release/linux-amd64/minio
chmod +x minio
./minio server /path/to/data
```

## Using with AWS CLI
Configure with temporary profile or environment variables:
```
export AWS_ACCESS_KEY_ID=minioadmin
export AWS_SECRET_ACCESS_KEY=minioadmin
aws --endpoint-url http://localhost:9000 s3 mb s3://test-bucket
aws --endpoint-url http://localhost:9000 s3 cp file.txt s3://test-bucket/file.txt
aws --endpoint-url http://localhost:9000 s3 ls s3://test-bucket
```
No code changes required if your app uses S3 SDKs — just set the S3 endpoint and credentials.

## Example: SDKs and tools
- Python boto3: pass `endpoint_url="http://localhost:9000"`
- s3cmd/s3fs: set endpoint and credentials in config
- CI tests: spin up MinIO container and run tests against it

## Notes
- For production, use secure credentials, TLS, and distributed MinIO setup.
- Persistent storage: mount host volumes or use network block storage.
- Documentation and examples: [https://min.io](https://min.io)

Minimal and compatible — use MinIO to keep all S3 tooling and processes the same while enabling fast local testing and lightweight deployments.
```

