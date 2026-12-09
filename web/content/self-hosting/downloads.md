---
title: Downloads
description: The helper scripts and values templates the install guides use, with their SHA-256 checksums.
---

Step 1 of each install guide downloads every file for its cloud and checks it
against the folder's `SHA256SUMS`. You can also fetch and check a file on its
own:

```sh
curl -fsSLO https://agentrelay.com/self-hosting/files/eks/rds-setup.sh
curl -fsSL https://agentrelay.com/self-hosting/files/eks/SHA256SUMS | grep ' rds-setup.sh$' | shasum -a 256 -c
```

Read a script before you run it. None of them sends anything to Agent Relay,
and none prints a secret.

<!-- files:start -->
## AWS (EKS)

Used by [this guide](/docs/self-hosting/install-eks). Checksums: [`SHA256SUMS`](https://agentrelay.com/self-hosting/files/eks/SHA256SUMS).

| File | SHA-256 |
|---|---|
| [`add-user.sh`](https://agentrelay.com/self-hosting/files/eks/add-user.sh) | `fe4e879e558c0a2c5f7d52a0a1cfd7a48f5df7b4c7a1ace36b8197576e65967e` |
| [`create-iam.sh`](https://agentrelay.com/self-hosting/files/eks/create-iam.sh) | `bbf3283ad181d7d9245f33b4cdf1e2a961d9eb87462b78945bd112909424acd1` |
| [`create-secrets.sh`](https://agentrelay.com/self-hosting/files/eks/create-secrets.sh) | `467fb1608993f425339339524cad4671e350b34cb92906f3347f59d869032285` |
| [`helm-secrets-prepare.sh`](https://agentrelay.com/self-hosting/files/eks/helm-secrets-prepare.sh) | `5130813b4b6e26998c6c02a5403a5a4ee81f2c0e28e2b7fc8dc7e32ede0ffe1b` |
| [`okta-setup.sh`](https://agentrelay.com/self-hosting/files/eks/okta-setup.sh) | `6638cba1f85c20912e841aa257fb1efb49fa0eecba1f5ff5f8ca9b012b71ab14` |
| [`opensearch-roles-via-cluster.sh`](https://agentrelay.com/self-hosting/files/eks/opensearch-roles-via-cluster.sh) | `9ca8edea19dc486b91bb72913d0a2e81c243229b44bd0aa3b62051573bfd7930` |
| [`rds-session-erase-search.sql`](https://agentrelay.com/self-hosting/files/eks/rds-session-erase-search.sql) | `fcfbca110103573d9f6b168c15f2526c23bf678c18e3b48b21c47ea3b80e3933` |
| [`rds-setup.sh`](https://agentrelay.com/self-hosting/files/eks/rds-setup.sh) | `f5ec7386147341788a0fd454c3bf6202102b976eb36d791f77fda48acc1629e9` |
| [`values.yaml`](https://agentrelay.com/self-hosting/files/eks/values.yaml) | `48d10fcef6efa51395ee449bcadd0b2b207e3e0f9fbcdaca9111468a9640582f` |

## Google Cloud (GKE)

Used by [this guide](/docs/self-hosting/install-gke). Checksums: [`SHA256SUMS`](https://agentrelay.com/self-hosting/files/gke/SHA256SUMS).

| File | SHA-256 |
|---|---|
| [`add-user.sh`](https://agentrelay.com/self-hosting/files/gke/add-user.sh) | `64656f743f1c04b69044f5403bb70914d824179edfb3de596f84e559e7105303` |
| [`cloud-sql-setup.sh`](https://agentrelay.com/self-hosting/files/gke/cloud-sql-setup.sh) | `044f4227a119438cf4bf42b5eb32a2bcac112dcc223dbd4a5bb99df290639a0b` |
| [`create-secrets.sh`](https://agentrelay.com/self-hosting/files/gke/create-secrets.sh) | `7d29fc204f96e99263892b970d6a5fa67b080474d2cd1436a936aaea640ae014` |
| [`create-workload-identity.sh`](https://agentrelay.com/self-hosting/files/gke/create-workload-identity.sh) | `b474bf2ddd9e01ca67c905a1d9652ccaf80b74eb47a56ddffb46071b2fafff7e` |
| [`first-admin.sh`](https://agentrelay.com/self-hosting/files/gke/first-admin.sh) | `7991981ce1bab75fd4385f851f7a1e67bdc9733a51ad3ab9951ca3fbd7c3e2a0` |
| [`helm-secrets-prepare.sh`](https://agentrelay.com/self-hosting/files/gke/helm-secrets-prepare.sh) | `9765db91bf847dd8db1e43a84515ae1edaf5e3272f9379e8e70adbfab5c7ffb1` |
| [`managed-values-byo.sh`](https://agentrelay.com/self-hosting/files/gke/managed-values-byo.sh) | `9fa8e76b98949612855498795c36a77557717a905b18d7cfe34dca78aeac56ea` |
| [`okta-setup.sh`](https://agentrelay.com/self-hosting/files/gke/okta-setup.sh) | `6638cba1f85c20912e841aa257fb1efb49fa0eecba1f5ff5f8ca9b012b71ab14` |
| [`preflight.sh`](https://agentrelay.com/self-hosting/files/gke/preflight.sh) | `9bea275beba44ad2f9fb0d8aea76b33322fbba97cd3ec291b75ae3715afc4c55` |
| [`values.yaml`](https://agentrelay.com/self-hosting/files/gke/values.yaml) | `5bc10c1e43428ad2a5b1c6ad30883899d5ea3727da33a76e8c69b59c407aad55` |
<!-- files:end -->

The charts, Terraform and the remaining scripts (the load balancer generator,
the upgrader, the support bundle) come from the public
[AgentWorkforce/infra](https://github.com/AgentWorkforce/infra) repository at
the release tag each guide names.
