# Terraform Infrastructure

This directory contains Terraform configurations for deploying the Diagram Compiler Platform to cloud providers.

## Prerequisites

- Terraform 1.0+
- Cloud provider CLI configured (AWS, GCP, Azure)
- kubectl configured for target cluster

## Usage

### AWS EKS

```bash
cd aws/eks
terraform init
terraform plan
terraform apply
```

### Google GKE

```bash
cd gcp/gke
terraform init
terraform plan
terraform apply
```

### Azure AKS

```bash
cd azure/aks
terraform init
terraform plan
terraform apply
```

## Architecture

- **Kubernetes Cluster**: Managed Kubernetes service
- **Load Balancer**: External load balancer for API Gateway
- **Ingress**: NGINX ingress controller
- **Storage**: Persistent volumes for databases
- **Monitoring**: Prometheus and Grafana
- **Logging**: ELK stack or similar

## Security

- Network policies for service isolation
- RBAC for Kubernetes resources
- Secrets management
- TLS certificates
- Pod security policies
