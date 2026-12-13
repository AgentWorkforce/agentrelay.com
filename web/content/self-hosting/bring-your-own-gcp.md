---
title: Bring your own Google Cloud resources
description: Exact specs for creating Cloud SQL, Cloud Storage, Memorystore, Pub/Sub and the Workload Identity grants yourself, instead of with Terraform.
---

Use this page instead of step 4 of [Install on GKE](/docs/self-hosting/install-gke)
when your team creates every resource itself. Create everything in the **same
project and region as the GKE cluster**, on the **cluster's VPC**, then continue
at step 5.

Names in `<...>` are yours. The namespace (`agent-relay`) and the ServiceAccount
names are fixed: the Helm chart creates exactly these.

## Bringing your own Terraform

Your team may already have Terraform that created the cluster, network,
Cloud SQL or bucket. Before Helm can install, **all** of these must exist in
the cluster's project and region, on the cluster's VPC:

| Resource | Requirement |
|---|---|
| Cloud SQL for PostgreSQL 17 | Private IP, server CA mode `GOOGLE_MANAGED_CAS_CA`, a private DNS zone for its `*.sql-psa.goog.` name, admin password in Secret Manager ([section 2](#2-cloud-sql-for-postgresql)) |
| Sessions bucket | Single region, uniform access, object access for the pipeline service accounts |
| Memorystore for Redis | Standard HA, transit encryption `SERVER_AUTHENTICATION`, AUTH **off** |
| Pub/Sub | Pipeline topic and pull subscription, dead-letter topic and its pull subscription ([section 5](#5-pub-sub)) |
| Artifact Registry | The image mirror repository (step 5 of the install) |
| Workload Identity grants | Every grant in [Who runs the install](#who-runs-the-install) and the sections below |
| Edge resources | Those of the [edge profile](/docs/self-hosting/install-gke#before-step-1-choose-your-edge-profile) you chose |

Missing any of them is the most common reason a partly custom install never
comes up. The read-only
[`preflight.sh`](https://agentrelay.com/self-hosting/files/gke/preflight.sh)
lists what it can see. It verifies the sessions bucket and its grants, the
admin secret and the Pub/Sub queue only when you name them (`SESSIONS_BUCKET`,
`ADMIN_SECRET`, `PUBSUB_TOPIC`, `PUBSUB_SUBSCRIPTION`), and checks the
Cloudflare origin certificate only when it can reach the cluster. Otherwise it
prints `CHECK` when something that might qualify exists, and `MISSING` when
nothing does. A read that Google Cloud refuses is a `CHECK` too. Treat every
`CHECK` as unverified, and confirm a `MISSING` resource really is absent
before creating it.

**Only one Terraform state may own each resource.** Keep owning what your
Terraform created, and add only what is missing:

- **With this page's specs** (the release on the install page): create the
  missing resources yourselves, skip step 4 of the install and continue at
  step 5.
- **With our platform Terraform from a later release** (ask us for it): in
  step 4's `terraform.tfvars`, name what you already own and leave
  `sessions_bucket_name` out:

  ```hcl
  existing_cloud_sql_instance              = "<instance name>"
  existing_cloud_sql_dns_zone              = true   # your Terraform created its private sql-psa.goog zone
  existing_cloud_sql_admin_username        = "<administrator>"
  existing_cloud_sql_admin_password_secret = "projects/<project id>/secrets/<admin password secret>"
  existing_sessions_bucket                 = "<bucket name>"
  ```

  It adopts only Cloud SQL and the sessions bucket, and still creates
  Memorystore and Pub/Sub, so use it only when your Terraform did not create
  those. Before applying, check that `terraform plan` shows no
  `google_sql_database_instance` and no `google_storage_bucket` to add; that
  confirms the adoption. Databases that already exist on the instance (for
  example because `cloud-sql-setup.sh` already ran) are imported first: add one
  block per existing database next to `terraform.tfvars`, then plan.

  ```hcl
  import {
    to = google_sql_database.existing["relaycontrol"]
    id = "projects/<project id>/instances/<instance name>/databases/relaycontrol"
  }
  ```

  Repeat for `relaycast`, `hoopdb` and `relayhistory`, for each one that
  exists on the instance (this root creates all four on a fresh install).
  Omit any database that does not exist.

  If another Terraform root already declares those databases, hand them over
  without deleting them: first run `terraform state rm` on their addresses in
  that root, then delete their `google_sql_database` blocks there, and check
  that its `terraform plan` shows no database changes. In the other order, an
  apply between the two steps would destroy the databases. Only then add the `import`
  blocks here. Two roots must never declare the same database.

**Keep every state in Cloud Storage.** If your state is only on one laptop,
move it into the project's state bucket before anyone else plans against the
project. First run the `gcloud storage buckets` commands at the start of step
4 of the install: they create the bucket if it does not exist yet, and always
turn on versioning. Then:

```sh
P=foundation   # this root's own prefix: never one another root uses
# Writes the GCS backend override; stops if one exists without a gcs backend.
if [ -e backend_override.tf ]; then grep -q 'backend "gcs"' backend_override.tf
else printf 'terraform {\n  backend "gcs" {}\n}\n' > backend_override.tf; fi &&
terraform init -migrate-state -backend-config="bucket=<project id>-tfstate" -backend-config="prefix=$P" &&
terraform plan   # must show no changes
```

If it stops before `init`, the root already has a `backend_override.tf`
without a GCS backend: in that file, replace its `backend` block with
`backend "gcs" {}` (or add one inside its `terraform` block if it has none),
keep the rest, and run the snippet again. If `init` asks whether to overwrite
an existing state in the bucket, answer `no` and choose another prefix unless
that state is this root's own from an earlier migration: copying over it
replaces another root's state.

If the state file is lost, write `import` blocks for every resource your code
declares and run `terraform plan` against a new state in the bucket. Apply only
when the plan shows those imports and nothing to add, change or destroy (fix
the code until it does), then check that a second `terraform plan` shows no
changes before you change anything else. Never let
two states, or a state and someone in the console, manage the same resource.

<!-- agent
These resources are created by the human's team, usually with their own
infrastructure code. Offer the specs; run a command only when the human asks
and approves it. Never put a password on a command line on the human's behalf.
-->

## 1. Network

The cluster's VPC needs **Private Services Access**: an allocated range and a
`servicenetworking.googleapis.com` peering. Cloud SQL and Memorystore both take
private addresses from it. Nothing in this install uses a public IP except the
load balancer.

## 2. Cloud SQL for PostgreSQL

| Setting | Value |
|---|---|
| Version | PostgreSQL **17** |
| Size for a first install | Enterprise, `db-custom-2-7680` (2 vCPU, 7.5 GB), 100 GB SSD with storage auto-increase |
| Availability | **Regional** (high availability) |
| Connectivity | **Private IP only** on the cluster VPC; public IP **off** |
| Server CA mode | **`GOOGLE_MANAGED_CAS_CA`** (shared CA). Required: the services verify the server with `sslmode=verify-full` against the instance's DNS name |
| SSL mode | `ENCRYPTED_ONLY` (no client certificates) |
| Backups | automated daily, 14 kept, point-in-time recovery on (7 days of logs) |
| Flags | `cloudsql.iam_authentication`, `log_connections`, `log_disconnections`, `log_checkpoints`, `log_lock_waits` = `on` |
| Extensions | `vector`, `pg_trgm`, `btree_gin` (created by `cloud-sql-setup.sh`) |
| Databases | none up front: `cloud-sql-setup.sh pre` creates `relaycontrol`, `relaycast` and `hoopdb` |

Create an admin login for the install, with its password in Secret Manager.
Don't use the `postgres` user; `cloud-sql-setup.sh` reads this login's password:

```sh
read -rs -p 'Password for agent_relay_admin: ' PW; echo
gcloud sql users create agent_relay_admin --instance <instance> --password "$PW"
printf '%s' "$PW" | gcloud secrets create agent-relay-pg-admin-password --data-file=- --replication-policy automatic
unset PW
```

`gcloud sql users create --password` puts the password on your own shell's
command line. If that isn't acceptable, set it in the console instead.

**The private DNS name.** With the shared CA, the server certificate names the
instance's DNS name, such as `<id>.<hash>.<region>.sql-psa.goog.`. The cluster
must resolve that name to the private IP:

```sh
gcloud sql instances describe <instance> --format='value(dnsNames[0].name,ipAddresses[0].ipAddress)'
gcloud dns managed-zones create <instance>-cloud-sql --visibility private \
  --networks <cluster VPC> --dns-name <that DNS name> --description 'Cloud SQL verified DNS'
gcloud dns record-sets create <that DNS name> --zone <instance>-cloud-sql --type A --ttl 300 --rrdatas <private IP>
```

**Done when:** from inside the cluster this prints `accepting connections`.
The check pulls the PostgreSQL image from your mirror, so run it after step 5
of the install has filled the mirror:

```sh
P=pgcheck-$RANDOM
kubectl run "$P" --restart=Never \
  --image=<MIRROR_ROOT>/ghcr.io/cloudnative-pg/postgresql@sha256:ed6923f9ba2399cf9070379a353c710c29ced8a294be73986a2c3dae7e599ce3 \
  -- sleep 3600
kubectl wait --for=condition=Ready "pod/$P" --timeout=5m
for i in $(seq 30); do kubectl exec "$P" -- true 2>/dev/null && break; sleep 5; done
kubectl exec "$P" -- pg_isready -h <that DNS name> -p 5432 -t 10; rc=$?
kubectl delete pod "$P" --wait=false; (exit $rc)
```

The pod starts detached instead of with `kubectl run --rm -i`: on a node that
was just created, attaching (or `exec`) fails with `tls: internal error` until
the node's kubelet certificate is issued, so the loop retries `exec` for up to
two and a half minutes. The block exits with `pg_isready`'s status, and deletes
only the pod it created.

## 3. Cloud Storage bucket for session data

| Setting | Value |
|---|---|
| Location | the cluster's region |
| Storage class | Standard |
| Access control | **uniform bucket-level access**; public access prevention **enforced** |
| Versioning | **on**, with a lifecycle rule deleting noncurrent versions after 30 days |
| Soft delete | 7 days (the default) |
| Lifecycle | abort incomplete multipart uploads after 7 days |
| Encryption | Google-managed, or a customer-managed key (see below) |

## 4. Memorystore for Redis

| Setting | Value |
|---|---|
| Tier | **Standard** (HA), 5 GB |
| Version | Redis 7.2 |
| Network | the cluster VPC, connect mode **Private Services Access** |
| In-transit encryption | **Server authentication** (TLS) |
| AUTH | **off**. The services don't send Redis credentials, so reachability is the control: keep the instance on a VPC that only the cluster and your admins can reach |
| Maintenance | any weekly window |

## 5. Pub/Sub

- Topic `<name>-pipeline`: message retention 7 days, storage restricted to the
  cluster's region.
- Topic `<name>-pipeline-dead-letter`: the same settings.
- Pull subscription `<name>-pipeline` on the first topic: ack deadline 600 s,
  retention 7 days, never expires, retry backoff 10 s to 600 s, dead-letter to
  `<name>-pipeline-dead-letter` after 8 attempts.
- Pull subscription `<name>-pipeline-dead-letter` on the dead-letter topic:
  retention 7 days, never expires (for inspecting failures).

## 6. Search and the certificate

**Search:** nothing to create. Transcript search is stored in Cloud SQL.

**Certificate:** nothing to create. The chart creates a Google-managed
certificate for `<domain>`, `api.<domain>`, `cast.<domain>` and
`history.<domain>`. You reserve the static IP and create the DNS records in
step 6 of the install. Want your own certificate from your CA instead? Talk to
us: the tested path is the Google-managed certificate.

## 7. Workload Identity grants

The pods get Google Cloud access through **GKE Workload Identity Federation**,
granted **directly to the Kubernetes ServiceAccounts**. There are no Google
service accounts, no service account keys and no HMAC keys. Every grant is on
one resource, never on the project.

Each Kubernetes ServiceAccount is addressed as (project **number** first, then
the project **id** in the pool name):

```text
principal://iam.googleapis.com/projects/<project NUMBER>/locations/global/workloadIdentityPools/<project id>.svc.id.goog/subject/ns/agent-relay/sa/<ServiceAccount>
```

| Resource | Role | Granted to |
|---|---|---|
| Sessions bucket | `roles/storage.objectUser` | `agent-relay-worker`, `agent-relay-session-ingest-api`, `agent-relay-read-api`, `agent-relay-search-indexer`, `agent-relay-alleyoop` |
| Topic `<name>-pipeline` | `roles/pubsub.publisher` | `agent-relay-worker`, `agent-relay-session-ingest-api` |
| Subscription `<name>-pipeline` | `roles/pubsub.subscriber` | `agent-relay-worker`, `agent-relay-search-indexer` |
| Topic `<name>-pipeline-dead-letter` | `roles/pubsub.publisher` | the Pub/Sub service agent `service-<project number>@gcp-sa-pubsub.iam.gserviceaccount.com` |
| Subscription `<name>-pipeline` | `roles/pubsub.subscriber` | the same Pub/Sub service agent (needed for dead-lettering) |
| Your Artifact Registry mirror | `roles/artifactregistry.reader` | the GKE node service account |
| The Cloud SQL admin password secret | `roles/secretmanager.secretAccessor` | **the person running the install** (not a pod) |

`agent-relay-alleyoop` isn't used by this install. The grant is harmless and
matches the tested setup. Nothing in the cluster needs a Cloud SQL or
Memorystore IAM role: the services connect over verified TLS with database
passwords.

Create the grants with your own tooling, or with the optional script that came
with step 1's files:

```sh
PROJECT_ID=<project id> BUCKET=<bucket> TOPIC=<name>-pipeline SUBSCRIPTION=<name>-pipeline \
DEAD_LETTER_TOPIC=<name>-pipeline-dead-letter bash create-workload-identity.sh
```

**Done when:** it ends with `done: 11 grants`. It is safe to rerun.

## Customer-managed keys

With a customer-managed KMS key (CMEK) on the bucket, Cloud SQL or the Pub/Sub
topics, grant `roles/cloudkms.cryptoKeyEncrypterDecrypter` on the key to these
**service agents** before creating the resources:

- Cloud Storage: `service-<project number>@gs-project-accounts.iam.gserviceaccount.com`;
- Cloud SQL: `service-<project number>@gcp-sa-cloud-sql.iam.gserviceaccount.com`;
- Pub/Sub: `service-<project number>@gcp-sa-pubsub.iam.gserviceaccount.com`.

The pods themselves need no KMS role. CMEK wasn't covered by the GKE test.

## Who runs the install

The person running [Install on GKE](/docs/self-hosting/install-gke) needs, in
the project:

- to create the resources: Cloud SQL Admin, Storage Admin, Pub/Sub Admin, Cloud
  Memorystore Redis Admin, DNS Administrator (for the private Cloud SQL zone),
  Secret Manager Admin, Compute Network Viewer, Service Account Admin (only
  with `desktop_feed_bucket_name`: it creates relay-control's Google service
  account and its bindings), and permission to set IAM policy on the resources
  above; or project Owner;
- `roles/container.developer` (or admin) on the cluster, plus Kubernetes RBAC to
  create a namespace and cluster-scoped objects;
- `roles/secretmanager.secretAccessor` on the Cloud SQL admin password secret.

## Then: the settings file

Generate the non-secret managed-services file that Terraform would have
written:

```sh
GCP_PROJECT_ID=<project id> REGION=<region> CLOUD_SQL_INSTANCE=<instance> \
SESSIONS_BUCKET=<bucket> REDIS_INSTANCE=<memorystore instance> \
PUBSUB_TOPIC=<name>-pipeline PUBSUB_SUBSCRIPTION=<name>-pipeline \
  bash managed-values-byo.sh > managed-values.json
```

**Done when:** `jq -r '.["sessions-pipeline"].worker.postgresCa.sha256' managed-values.json`
prints a 64-character hash.

In step 7 of the install, replace the six lines between `PG=` and `unset` in
`settings.sh` with:

```sh
export CLOUD_SQL_INSTANCE=<instance>
export CLOUD_SQL_HOST=<the instance DNS name, with its trailing dot>
export CLOUD_SQL_ADMIN_USER=agent_relay_admin
export CLOUD_SQL_ADMIN_SECRET_ID=agent-relay-pg-admin-password
export CLOUD_SQL_CA_SHA256="$(jq -r '.["sessions-pipeline"].worker.postgresCa.sha256' "$INSTALL_DIR/managed-values.json")"
export SESSIONS_BUCKET=<bucket>
```

Then continue with step 5 (images) and steps 6 to 15 as written.
