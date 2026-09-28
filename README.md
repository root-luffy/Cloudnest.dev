<p align="center">
  <img src="assets/banner.svg" alt="Cloudnest.dev: your AWS cloud, nested on localhost" width="100%">
</p>

<p align="center">
  <b>Run S3, Lambda, DynamoDB, SQS and 31 more AWS APIs on your own machine.</b><br>
  One container, one port (<code>:4566</code>), no AWS account, no cloud bill.<br>
  <sub>Cloudnest.dev is a fork of the open-source <a href="https://github.com/localstack/localstack">LocalStack</a> core.</sub>
</p>

<p align="center">
  <a href="#services"><img alt="35 AWS APIs" src="https://img.shields.io/badge/AWS%20APIs-35-2dd4bf"></a>
  <a href="#quick-start"><img alt="Docker" src="https://img.shields.io/badge/runs%20in-Docker-2496ED?logo=docker&logoColor=white"></a>
  <a href=".python-version"><img alt="Python 3.13" src="https://img.shields.io/badge/python-3.13-3776AB?logo=python&logoColor=white"></a>
  <a href="LICENSE.txt"><img alt="License: Apache 2.0" src="https://img.shields.io/badge/license-Apache%202.0-f59e0b"></a>
  <a href="https://github.com/localstack/localstack"><img alt="Fork of LocalStack" src="https://img.shields.io/badge/fork%20of-LocalStack-64748b"></a>
</p>

<p align="center">
  <a href="#why-cloudnest">Why</a> •
  <a href="#how-it-works">How it works</a> •
  <a href="#quick-start">Quick start</a> •
  <a href="#services">Services</a> •
  <a href="#configuration">Configuration</a> •
  <a href="#run-from-source">From source</a> •
  <a href="#cloudnest-console-in-progress">Console</a> •
  <a href="#faq">FAQ</a>
</p>

---

## Why Cloudnest

Testing against real AWS is slow, costs money, needs credentials and breaks on a plane.
Cloudnest runs a local copy of the AWS APIs in a single Docker container, so your CLI, SDKs,
Terraform and CDK talk to `localhost` instead of the cloud.

- **Drop-in:** point any AWS client at `http://localhost:4566` and keep your code unchanged.
- **Realistic:** requests are parsed and answered using the official AWS service specs.
- **Throwaway or persistent:** state lives in memory by default; flip `PERSISTENCE=1` to keep it.
- **CI-friendly:** it's just a container. Start it, run your integration tests, throw it away.

> [!NOTE]
> Upstream LocalStack has consolidated its development into a unified image and archived its
> community repository. This repo is based on that codebase at its final upstream commit
> (shortly after the `4.14.0` release), under the same Apache 2.0 license.

## How it works

<p align="center">
  <img src="assets/architecture.svg" alt="AWS clients call the gateway on port 4566; a handler chain detects the service, applies auth, region and account, parses the AWS protocol and routes to a service provider; providers keep state per account and region, optionally persisted to a volume" width="100%">
</p>

1. **Gateway.** Every call, for every service, arrives on port `4566`
   ([`aws/app.py`](localstack-core/localstack/aws/app.py)).
2. **Handler chain.** The request is matched to a service, tagged with region and account, and
   parsed with the same protocol rules AWS uses ([`aws/handlers/`](localstack-core/localstack/aws/handlers)).
3. **Providers.** A Python provider for that service handles the operation. Services load lazily
   on first use; operations a provider doesn't implement fall back to
   [moto](https://github.com/getmoto/moto) ([`services/providers.py`](localstack-core/localstack/services/providers.py)).
4. **State.** Each provider keeps its resources in stores scoped per account and region.
   Lambda functions run in their own containers through the mounted Docker socket.

## Quick start

You need [Docker](https://docs.docker.com/get-docker/) with Compose.

```bash
git clone https://github.com/root-luffy/Cloudnest.dev.git
cd Cloudnest.dev
docker compose up -d
```

Check it's alive:

```bash
curl http://localhost:4566/_localstack/health
```

Then use any AWS tool with dummy credentials and the local endpoint:

```bash
export AWS_ACCESS_KEY_ID=test AWS_SECRET_ACCESS_KEY=test AWS_DEFAULT_REGION=us-east-1

aws --endpoint-url=http://localhost:4566 s3 mb s3://my-bucket
aws --endpoint-url=http://localhost:4566 sqs create-queue --queue-name sample-queue
aws --endpoint-url=http://localhost:4566 dynamodb list-tables
```

> [!IMPORTANT]
> [`docker-compose.yml`](docker-compose.yml) uses the `localstack/localstack` image from Docker Hub,
> which is published upstream and may not match this repo's code exactly. To run **this** code,
> build the image locally first (it is tagged `localstack/localstack:latest`, so Compose picks it up):
>
> ```bash
> IMAGE_NAME=localstack/localstack PLATFORM=amd64 ./bin/docker-helper.sh build   # arm64 on Apple Silicon
> docker compose up -d
> ```

<details>
<summary><b>What the Compose file sets up</b></summary>

| Setting | Value |
| --- | --- |
| Gateway | `127.0.0.1:4566` |
| External service ports | `127.0.0.1:4510-4559` |
| Data volume | `${LOCALSTACK_VOLUME_DIR:-./volume}` → `/var/lib/localstack` |
| Docker socket | `/var/run/docker.sock` (used to run Lambda containers) |
| Container name | `${LOCALSTACK_DOCKER_NAME:-localstack-main}` |

</details>

## Services

<p align="center">
  <img src="assets/services.svg" alt="The 35 emulated AWS APIs grouped by category: compute, storage and data, messaging, security, management, networking and ML" width="100%">
</p>

Each service lives in its own package under
[`localstack-core/localstack/services/`](localstack-core/localstack/services), with a
`provider.py` for the API and, where supported, CloudFormation resource providers.
Coverage varies per operation, so check the provider or the tests under
[`tests/aws/services/`](tests/aws/services) for what a given service supports.

## Configuration

Configuration is read from environment variables
([`config.py`](localstack-core/localstack/config.py)). With Compose, add them under
`environment:` in [`docker-compose.yml`](docker-compose.yml).

| Variable | Default | What it does |
| --- | --- | --- |
| `DEBUG` | `0` | `1` enables verbose debug logging. |
| `LS_LOG` | unset | Log level, e.g. `debug`, `trace` (logs every request and response). |
| `PERSISTENCE` | `0` | `1` saves service state to `/var/lib/localstack` so it survives restarts. |
| `GATEWAY_LISTEN` | `:4566` | Address(es) the gateway binds to, comma-separated. |
| `GATEWAY_SERVER` | `twisted` | HTTP server implementation (`twisted` or `hypercorn`). |
| `EAGER_SERVICE_LOADING` | `0` | `1` starts all services at boot instead of on first request. |
| `DNS_ADDRESS` | `0.0.0.0` | Where the built-in DNS server binds; `0` disables it. |
| `DISABLE_CORS_CHECKS` | `0` | `1` turns off CORS enforcement. |
| `EXTRA_CORS_ALLOWED_ORIGINS` | unset | Extra origins allowed to call the gateway from a browser. |
| `LAMBDA_DOCKER_NETWORK` | unset | Docker network to attach Lambda containers to. |
| `ALLOW_NONSTANDARD_REGIONS` | `0` | `1` accepts region names AWS doesn't have. |
| `LOCALSTACK_VOLUME_DIR` | `./volume` | Compose only: host folder mounted as the data volume. |

Startup hooks: drop `.sh` or `.py` scripts into `/etc/localstack/init/{boot,start,ready,shutdown}.d`
and they run at that stage, handy for seeding buckets or queues on `ready`.

## Run from source

For hacking on the emulator itself (Python 3.13, see [`.python-version`](.python-version)):

```bash
make install     # create .venv and install dev dependencies
make start       # run the runtime on your host (python -m localstack.runtime.main)
```

| Command | Does |
| --- | --- |
| `make test` | Run the test suite (`TEST_PATH=tests/aws/services/s3` to narrow it) |
| `make lint` | Ruff lint + format check |
| `make format` | Auto-format with Ruff |
| `make usage` | List every Makefile target |

> [!TIP]
> In host mode the DNS server wants port 53 and asks for `sudo`. Set `DNS_ADDRESS=0` to skip it.
> Some services need extra tools on the host: Java for DynamoDB, Node.js for Kinesis.
> The full guide is in [docs/development-environment-setup](docs/development-environment-setup/README.md).

## CloudNest Console (in progress)

A browser UI for Cloudnest is being built on the
[`feat/console`](https://github.com/root-luffy/Cloudnest.dev/tree/feat/console) branch and is
**not on `main` yet**. It pairs a React + Vite + Tailwind frontend with an Express + AWS SDK v3
backend, adds generic list/detail pages for the registered services and deeper pages for S3,
DynamoDB, SQS, SNS, Lambda and CloudWatch Logs. See `apps/README.md` on that branch to try it.

## FAQ

<details>
<summary><b>My SDK says "could not connect" or hits real AWS</b></summary>

Set the endpoint explicitly (`--endpoint-url=http://localhost:4566`, or `endpoint_url=` in
boto3) and use dummy credentials such as `test` / `test`. Without an endpoint override,
clients go to real AWS.
</details>

<details>
<summary><b>My data is gone after a restart</b></summary>

State is in memory by default. Set `PERSISTENCE=1` and keep the `/var/lib/localstack` volume
mounted (Compose does this for you).
</details>

<details>
<summary><b>Lambda functions don't start</b></summary>

Lambda runs each function in its own container, so the Docker socket must be mounted into
the Cloudnest container (it is in [`docker-compose.yml`](docker-compose.yml)). If your functions
need to reach other containers, set `LAMBDA_DOCKER_NETWORK`.
</details>

<details>
<summary><b>How do I see what's happening inside?</b></summary>

`docker compose logs -f`, with `DEBUG=1` for detail or `LS_LOG=trace` to log every request and
response. `GET /_localstack/health` shows which services are available and running.
</details>

## Project layout

```
Cloudnest.dev/
├── localstack-core/localstack/
│   ├── aws/                 gateway, handler chain, protocol parser/serializer
│   │   └── api/             generated AWS API types (don't edit)
│   ├── services/<service>/  one provider per AWS service (+ CloudFormation resources)
│   ├── runtime/             process startup, servers, init hooks
│   ├── dns/                 built-in DNS server
│   └── config.py            every environment variable
├── tests/                   aws/ integration, unit/, bootstrap/ ...
├── bin/                     Docker entrypoint and image build helper
├── docs/                    architecture concepts, testing and dev setup guides
├── assets/                  README illustrations
├── Dockerfile               full image   (Dockerfile.s3: S3-only image)
├── docker-compose.yml
└── Makefile
```

## Tech stack

**Python 3.13** runtime · **Twisted** / **Hypercorn** HTTP servers · **botocore** service specs
· **moto** fallback · **Docker** for the image and Lambda containers · **pytest** + **Ruff** for
tests and linting.

## Contributing

Issues and pull requests are welcome on
[root-luffy/Cloudnest.dev](https://github.com/root-luffy/Cloudnest.dev/issues). Before you
start, the [contributing guide](docs/CONTRIBUTING.md), [LocalStack concepts](docs/localstack-concepts/README.md)
and [testing docs](docs/testing/README.md) explain how providers, the handler chain and snapshot
tests fit together.

## License and credits

Released under the [Apache License 2.0](LICENSE.txt). Built on
[LocalStack](https://github.com/localstack/localstack): copyright (c) 2017+ LocalStack contributors
and (c) 2016 Atlassian Pty Ltd. The repo also carries LocalStack's
[End-User License Agreement](docs/end_user_license_agreement/README.md).
