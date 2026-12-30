<img src="assets/header.svg" width="100%" alt="Rahul Kr Sharma, Senior AWS Cloud / DevOps Engineer. Open to work, immediate joiner.">

<p align="center">
  <a href="#projects"><b>Projects</b></a> ·
  <a href="#tech-stack"><b>Tech Stack</b></a> ·
  <a href="#experience"><b>Experience</b></a> ·
  <a href="#certifications"><b>Certifications</b></a> ·
  <a href="#connect"><b>Connect</b></a>
</p>

I'm a cloud and DevOps engineer with 5+ years on AWS (Azure as my second platform), mostly in client production: multi-account environments, EKS clusters, Terraform, and the incidents when something broke. Based in Siliguri, open to relocation within India or remote work.

## Projects

<p align="center">
  <a href="https://traillens-cloudtrail.netlify.app"><img src="assets/traillens.svg" width="49%" alt="TrailLens v0.3.0: browser-based CloudTrail audit log viewer. Open the live app."></a>
  <a href="https://github.com/rahulsharma-rks/shipguard"><img src="assets/shipguard.svg" width="49%" alt="ShipGuard: DevSecOps pipeline on EKS with Argo CD, Kyverno, ZAP and signed images"></a>
</p>

<details>
<summary><b>What TrailLens catches</b> (click to expand)</summary>
<br>

Drop in a CloudTrail export and get a risk-flagged timeline of who changed what. Nothing leaves your browser. Version 0.3.0 added detections for:

- Commands run on servers
- Backdoor logins
- Code tampering
- Disabled alerts and removed guardrails
- AI and email service abuse

[Source code](https://github.com/rahulsharma-rks/traillens) · [Live app](https://traillens-cloudtrail.netlify.app)

</details>

<details>
<summary><b>How ShipGuard guards a release</b> (click to expand)</summary>
<br>

A DevSecOps pipeline for a Python API on AWS EKS. The pipeline blocks bad code and vulnerable images, and the cluster admits only images the pipeline signed.

- **Pull request:** tests, Gitleaks, Bandit, pip-audit, Semgrep, Checkov
- **Release:** image scan, CycloneDX SBOM, keyless cosign signing
- **Deploy:** Argo CD to staging, ZAP scan, then the same digest to prod
- **Cluster:** Kyverno rejects unsigned, tag-based or root containers
- **Watch:** Prometheus and Grafana with error and latency alerts

**A lesson from building it:** an unsigned image got through because the signature policy was still in Audit mode. Switching it to Deny fixed that.

[Code and docs](https://github.com/rahulsharma-rks/shipguard)

</details>

<p align="center">
  <a href="https://www.agensi.io/skills/eks-pod-failure-triage"><img src="assets/eks-triage.svg" width="100%" alt="EKS Pod Failure Triage: a free Claude skill that finds why EKS pods are crashing and plans the fix"></a>
</p>

<details>
<summary><b>What the triage skill covers</b> (click to expand)</summary>
<br>

- Image pull errors, OOMKilled and crash loops
- Pods stuck in Pending and failed probes
- Restart counts matched with exit codes to find the root cause
- A confidence score for each suggested fix
- Read-only investigation commands

[Get the skill](https://www.agensi.io/skills/eks-pod-failure-triage)

</details>

## 🎮 Game: save the cluster

It's 2 a.m. `payment-api` is in `CrashLoopBackOff` and your phone is ringing. The service runs on EKS, deployed by Argo CD.

<img src="assets/alert.gif" width="100%" alt="Terminal showing payment-api pods going into CrashLoopBackOff">

⌨️ **[Play the terminal version](https://rahulsharma-rks.github.io/rahulsharma-rks/game/)**: type commands against the clock. Or click through it here.

<details>
<summary>Delete the pods</summary>
<br>

💥 New pods crash the same way, and you've lost the previous logs. **Pick another.**

</details>

<details>
<summary>Run <code>kubectl describe pod</code> and <code>kubectl logs --previous</code></summary>
<br>

✅ Good call. Look before you touch.

### Level 2 of 3: you found a clue

```text
Last State:  Terminated
  Reason:    OOMKilled
  Exit Code: 137
Limits:      memory: 256Mi
Last deploy: 20 minutes ago
```

Customers are seeing errors. Your move?

<details>
<summary>Remove the memory limit</summary>
<br>

💥 The pod now eats into the node's memory and its neighbours get evicted. **Pick another.**

</details>

<details>
<summary>Run <code>kubectl rollout undo</code></summary>
<br>

↩️ Argo CD self-heal puts the broken release straight back. Git is the source of truth. **Pick another.**

</details>

<details>
<summary>Run <code>kubectl rollout restart</code></summary>
<br>

🔁 Same image, same crash. **Pick another.**

</details>

<details>
<summary>Run <code>git revert</code> on the release commit and let Argo CD sync</summary>
<br>

✅ Errors drop and the pods stay up.

### Level 3 of 3: pods are healthy again

What now?

<details>
<summary>Close the ticket and go back to sleep</summary>
<br>

💥 The same build ships again on Monday. **Pick another.**

</details>

<details>
<summary>Find the memory growth, load test, fix requests and limits, add an alert, write the RCA</summary>
<br>

<img src="assets/recovered.gif" width="100%" alt="Git revert restoring all payment-api pods to Running">

🏆 **Incident closed.** You kept users safe first, then fixed the cause.

Stuck on a real one? Try my [EKS Pod Failure Triage skill](https://www.agensi.io/skills/eks-pod-failure-triage).

</details>

<details>
<summary>Raise the limit to 4Gi and redeploy</summary>
<br>

💸 A leak will fill that too, just later. **Pick another.**

</details>

</details>

</details>

<details>
<summary>Add more nodes</summary>
<br>

💸 The bill goes up and the pods keep crashing. **Pick another.**

</details>

<sub>Close a section to try a different path.</sub>

## Tech Stack

**Cloud Platforms**<br>
![AWS](https://img.shields.io/badge/AWS-232F3E?style=flat-square) ![Microsoft Azure](https://img.shields.io/badge/Microsoft%20Azure-0078D4?style=flat-square)

**DevOps & Containers**<br>
![Kubernetes](https://img.shields.io/badge/Kubernetes-326CE5?style=flat-square&logo=kubernetes&logoColor=white) ![Amazon EKS](https://img.shields.io/badge/Amazon%20EKS-C75B12?style=flat-square) ![Docker](https://img.shields.io/badge/Docker-2496ED?style=flat-square&logo=docker&logoColor=white) ![Helm](https://img.shields.io/badge/Helm-0F1689?style=flat-square&logo=helm&logoColor=white) ![Argo CD](https://img.shields.io/badge/Argo%20CD-C9511F?style=flat-square&logo=argo&logoColor=white) ![GitHub Actions](https://img.shields.io/badge/GitHub%20Actions-2088FF?style=flat-square&logo=githubactions&logoColor=white) ![Jenkins](https://img.shields.io/badge/Jenkins-D24939?style=flat-square&logo=jenkins&logoColor=white) ![AWS CodePipeline](https://img.shields.io/badge/AWS%20CodePipeline-232F3E?style=flat-square)

**Infrastructure as Code**<br>
![Terraform](https://img.shields.io/badge/Terraform-844FBA?style=flat-square&logo=terraform&logoColor=white) ![AWS CloudFormation](https://img.shields.io/badge/AWS%20CloudFormation-C2185B?style=flat-square)

**Programming & Automation**<br>
![Python](https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white) ![Go](https://img.shields.io/badge/Go-007D9C?style=flat-square&logo=go&logoColor=white) ![Shell Scripting](https://img.shields.io/badge/Shell%20Scripting-333333?style=flat-square&logo=gnubash&logoColor=white) ![n8n](https://img.shields.io/badge/n8n-C13D5C?style=flat-square&logo=n8n&logoColor=white)

**Databases & Caching**<br>
![Amazon RDS](https://img.shields.io/badge/Amazon%20RDS-3B48CC?style=flat-square) ![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=flat-square&logo=mysql&logoColor=white) ![Redis](https://img.shields.io/badge/Redis-C6302B?style=flat-square&logo=redis&logoColor=white)

**Monitoring**<br>
![CloudWatch](https://img.shields.io/badge/CloudWatch-B0084D?style=flat-square) ![Prometheus](https://img.shields.io/badge/Prometheus-C2410C?style=flat-square&logo=prometheus&logoColor=white) ![Grafana](https://img.shields.io/badge/Grafana-C2620A?style=flat-square&logo=grafana&logoColor=white) ![Site24x7](https://img.shields.io/badge/Site24x7-2E7D32?style=flat-square) ![RCA](https://img.shields.io/badge/RCA-555555?style=flat-square)

**Security & FinOps**<br>
![IAM](https://img.shields.io/badge/IAM-8B1E2D?style=flat-square) ![GuardDuty](https://img.shields.io/badge/GuardDuty-8B1E2D?style=flat-square) ![CloudTrail](https://img.shields.io/badge/CloudTrail-8B1E2D?style=flat-square) ![AWS Config](https://img.shields.io/badge/AWS%20Config-8B1E2D?style=flat-square) ![Kyverno](https://img.shields.io/badge/Kyverno-1F4E8C?style=flat-square) ![Trusted Advisor](https://img.shields.io/badge/Trusted%20Advisor-1B660F?style=flat-square) ![Cost Explorer](https://img.shields.io/badge/Cost%20Explorer-1B660F?style=flat-square)

## Experience

**CloudThat Technologies Pvt. Ltd.** · Apr 2021 – Aug 2026<br>
Research Intern → Research Associate → Senior Research Associate, Cloud &amp; DevOps

- Client production on AWS across 10+ accounts, plus Azure workloads
- Ran 3–4 EKS clusters across dev, stage and prod, with planned upgrades
- Wrote and tested Terraform modules for VPC, EKS, ASG, EC2, ECR and CloudWatch
- Handled on-call with P1 response targets and wrote the RCAs
- Cut one account's monthly AWS spend by roughly 25%
- Mentored a team of 4–5 engineers

## Certifications

- [AWS Certified DevOps Engineer – Professional](https://www.credly.com/badges/4ce8901d-2e76-4b93-bcdb-1e80a5e239a7/public_url)
- [AWS Certified Generative AI Developer – Professional](https://www.credly.com/badges/be1c9352-f5d4-401c-87a2-8a7ffd8bbd70/public_url)
- [AWS Certified Solutions Architect – Associate](https://www.credly.com/badges/7b5ba99f-fd8d-4e2f-b96b-b16dc69155c0/public_url)
- [AWS Incident Response Demonstrated](https://www.credly.com/badges/6f6ea444-6d06-4e1e-bd36-9b64594dba31/public_url)
- [AWS Agentic AI Demonstrated](https://www.credly.com/badges/5fdfdf1b-c5d8-4da6-ae10-2e192ca51baf/public_url)

**Education:** MCA, Jain University, Bangalore (2021) · BCA, Siliguri Institute of Technology, MAKAUT (2018)

## Connect

I'm looking for Senior AWS Cloud, DevOps, SRE and Cloud Platform roles with real production Kubernetes ownership. I can join immediately.

[LinkedIn](https://www.linkedin.com/in/rahulsharma31/) · [Portfolio](https://rahulkspace.netlify.app/) · [Medium](https://medium.com/@rahulsharma-rks31) · [dev.to](https://dev.to/rahulkspace)
